/* eslint-disable @typescript-eslint/no-explicit-any */
import { PaymentStatusEnum, Prisma, RefundStatusEnum } from "@prisma/client";
import { prisma } from "../../../../config/database/db.prisma";
import {
  httpStatusCode,
  prismaConstant
} from "../../../../constants/common.constants";
import {
  orderMessages,
  paymentMessages,
  paymentMethodMessages,
} from "../../../../constants/payment.constants";
import { AppError } from "../../../../error/AppError";
import { PaymentGatewayWrapper } from "../../../../gateways/payment.gateway";
import { orderService } from "../../../../integrations/order/order.service";
import {
  CartEventDetails,
  InventoryEventDetails,
  PaymentEventDetails,
} from "../../../../messageBrokers/Interfaces/topics";
import { publishPaymentReleaseInventory } from "../../../../messageBrokers/producers/publishPaymentReleaseInventory";
import {
  publishPaymentFailedToOrder,
  publishPaymentSuccessToOrder,
} from "../../../../messageBrokers/producers/publishPaymentStatusToOrder";
import { publishPaymentSuccessToCart } from "../../../../messageBrokers/producers/publishPaymentToCart";
import {
  getPaginationOptions,
  getTotalPages,
} from "../../../../utils/pagination.util";
import * as payoutRepository from '../payout/payout.repository';
import { findPaymentsWithCount, paymentRepository } from "./payment.repository";
import { CreatePaymentMethodDTO, GetPaymentMethod, GetShopBalanceParams, PaymentMethodFilter, QueryParamsPayment } from "./payment.types";

class PaymentService {

  async createPayment(orderPayload: any) {
    const {
      correlationId,
      orderId = orderPayload._id,
      userId,
      shopId,
      cartId,
      amount = orderPayload.totalAmount,
      taxAmount = orderPayload.taxes?.taxAmount || 0,
      taxBreakdown = orderPayload.taxes || {},
      deliveryFee = orderPayload.deliveryFee || 0,
      platformFee = orderPayload.platformFee || 0,
      cartHandlingFee = orderPayload.cartHandlingFee || 0,
      paymentMetadata,
      items = [],
    } = orderPayload;

    const orderItems = items.map((item: any) => ({
      productId: item.productId,
      productName: item.productName,
      productImage: item.productImage,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      totalPrice: item.totalPrice,
      productDiscount: item.productDiscount || 0,
    }));

    const paymentData = {
      correlationId,
      orderId,
      userId,
      shopId,
      cartId,
      amount,
      taxAmount,
      taxBreakdown,
      deliveryFee,
      platformFee,
      cartHandlingFee,
      currency: paymentMetadata?.currency || "INR",
      status: PaymentStatusEnum.PENDING,
      method: paymentMetadata?.method,
      provider: paymentMetadata?.gateway,
      providerRefId: paymentMetadata?.transactionId,
      orderItems: {
        create: orderItems,
      },
    };

    return await paymentRepository.createPayment(paymentData);
  }

  async initiatePayment(orderId: string,upiId?:string) {
    const payment = await this.findOrCreatePayment(orderId);
    if (!payment)
      throw new AppError(
        httpStatusCode.BAD_REQUEST,
        paymentMessages.NO_PAYMENT_FOUND
      );

    const razorpayOrder = await PaymentGatewayWrapper.createOrder("razorpay", {
      amount: Math.round(payment.amount), // in paise in future
      currency: payment.currency,
      receipt: payment.id,
      upiId: upiId
    });

    await paymentRepository.updatePayment(payment.id, {
      status: PaymentStatusEnum.PENDING,
      gatewayOrderId: razorpayOrder.gatewayOrderId
    });

    return { razorpayOrder, chabi:process.env.RAZORPAY_KEY_ID,gopniye:process.env.RAZORPAY_KEY_SECRET};
  }

    async initiateRefund({
    paymentId,
    orderId,
    amount,
    reason,
  }: {
    paymentId:string,
    orderId: string;
    amount: number;
    reason?: string;
  }) {
    // Find the payment record
    const payment = await prisma.payment.findUnique({
      where: {
        id: paymentId,
        orderId: orderId
       },
    });

    if (!payment) {
      throw new AppError(
        httpStatusCode.NOT_FOUND,
        paymentMessages.NO_PAYMENT_FOUND
      );
    }

    if (!payment.providerRefId) {
      throw new AppError(
        httpStatusCode.BAD_REQUEST,
        "Missing providerRefId — cannot initiate refund"
      );
    }

    // Initiate refund with gateway (Razorpay)
    const refundResponse = await PaymentGatewayWrapper.initiateRefund("razorpay", {
      paymentRefId: payment.providerRefId,
      amount,
      currency: payment.currency,
      reason,
    });

    const refundAmount = refundResponse.amount? refundResponse.amount: amount;

    // Store refund record in DB
    const refund = await prisma.refund.create({
      data: {
        paymentId: payment.id,
        amount: refundAmount,
        reason,
        providerRefundId: refundResponse.refundId,
        status: this.mapRefundStatus(refundResponse.status),
        metadata: refundResponse,
      },
    });

    // Update payment summary (refund count & totals)
    const totalRefundedAmount = (payment.totalRefundedAmount ?? 0) + refund.amount;
    const refundCount = (payment.refundCount ?? 0) + 1;

    const isFullyRefunded = totalRefundedAmount >= payment.amount;

    const updatedPayment = await prisma.payment.update({
      where: { id: payment.id },
      data: {
        totalRefundedAmount,
        refundCount,
        status: isFullyRefunded ? PaymentStatusEnum.REFUNDED : payment.status,
      },
    });

    return {
      refund,
      payment: updatedPayment,
    };
  }


  async handlePaymentSuccess(paymentEntity: any) {
    const paymentId = paymentEntity.receipt;
    const providerRefId = paymentEntity.id;

    if (!paymentId || !providerRefId) {
      throw new Error("Missing Razorpay receipt or payment id");
    }

    const existingPayment = (await paymentRepository.findPaymentById(
      paymentId
    )) as any;

    if (!existingPayment) {
      return;
    }

    if (existingPayment.status === PaymentStatusEnum.COMPLETED) return;

    await prisma.$transaction(async (tx) => {
      let savedMethodId: string | undefined;
      const save = false //NOTE - This is to remain false till we get the compliance certificate(Not allowed to save card before that)

      if (save && paymentEntity.method === "card" && paymentEntity.card ) {
        const card = paymentEntity.card;
        const tokenId = paymentEntity.token_id;

        const savedMethod = await paymentRepository.upsertCard(
          existingPayment.userId,
          card,
          tokenId,
          tx
        );
        savedMethodId = savedMethod.id;
      }

      await paymentRepository.updatePayment(
        existingPayment.id,
        {
          status: PaymentStatusEnum.COMPLETED,
          providerRefId,
          method: paymentEntity.method,
          methodId: savedMethodId,
        },
        tx
      );
    });

    await publishPaymentSuccessToOrder({
      data: {
        orderId: existingPayment.orderId,
        paymentId: existingPayment.id,
        status: PaymentStatusEnum.COMPLETED,
        paymentMetadata: {
          gateway: existingPayment.provider ?? undefined,
          method: paymentEntity.method,
          transactionId: providerRefId,
          currency: existingPayment.currency,
          paidAt: existingPayment.updatedAt.toISOString(),
        },
        timestamp: new Date().toISOString(),
      },
      type: PaymentEventDetails.PAYMENT_SUCCESS,
    });

    await publishPaymentSuccessToCart({
      data: {
        cartId: existingPayment.cartId,
        paymentId: existingPayment.id,
        status: PaymentStatusEnum.COMPLETED,
        timestamp: new Date().toISOString(),
      },
      type: CartEventDetails.PAYMENT_SUCCESS_CART,
    });
  }

  async handlePaymentFailure(paymentEntity: any) {
    console.log("Handling payment failure for entity:", paymentEntity);
    const gatewayOrderId = paymentEntity.order_id;
    const providerRefId = paymentEntity.id;
    console.log("Gateway Order ID:", gatewayOrderId);
    const existingPayment = await paymentRepository.findPaymentByGatewayOrderId(gatewayOrderId);
    if (!existingPayment) {
      throw new Error("Payment not found for Razorpay order/receipt");
    }

    await paymentRepository.updatePayment(existingPayment.id, {
      status: PaymentStatusEnum.FAILED,
      providerRefId,
    });

    await publishPaymentFailedToOrder({
      type: PaymentEventDetails.PAYMENT_FAILED,
      data: {
        orderId: existingPayment.orderId,
        status: PaymentStatusEnum.FAILED,
        timestamp: new Date().toISOString(),
      },
    });

    await publishPaymentReleaseInventory({
      type: InventoryEventDetails.RELEASE_RESERVATION,
      data: {
        orderId: existingPayment.orderId,
        status: PaymentStatusEnum.FAILED,
        timestamp: new Date().toISOString(),
      },
    });
  }

  async getAllPayments(query: QueryParamsPayment) {
    const { page, limit, sort, skip } = getPaginationOptions(query);
    const where: Prisma.PaymentWhereInput = {};

    if (query.shopId) where.shopId = query.shopId;
    if (query.userId) where.userId = query.userId;
    if (query.status) where.status = query.status as PaymentStatusEnum;
    if (query.provider) where.provider = query.provider;

    if (query.startDate || query.endDate) {
      where.createdAt = {};
      if (query.startDate) where.createdAt.gte = new Date(query.startDate);
      if (query.endDate) where.createdAt.lte = new Date(query.endDate);
    }

    const sortField = Object.keys(sort)[0];
    const sortOrder = sort[sortField];

    const orderBy: Prisma.PaymentOrderByWithRelationInput = {
      [sortField]: sortOrder,
    };

    const { data, totalCount } = await findPaymentsWithCount({
      where,
      skip,
      take: limit,
      orderBy,
    });

    return {
      result: data,
      count: totalCount,
      page,
      limit,
      totalPages: getTotalPages(totalCount, limit),
    };
  }

  async getPaymentByOrderId(orderId: string) {
    const payment = await paymentRepository.findPayment({
      where: { orderId },
    });

    if (!payment) {
      throw new AppError(
        httpStatusCode.BAD_REQUEST,
        paymentMessages.NO_PAYMENT_FOUND
      );
    }
    return payment;
  }

  async getPaymentByPaymentId(paymentId: string) {
    const payment = await paymentRepository.findPayment({
      where: { id: paymentId },
    });

    if (!payment) {
      throw new AppError(
        httpStatusCode.BAD_REQUEST,
        paymentMessages.NO_PAYMENT_FOUND
      );
    }
    return payment;
  }

  private async findOrCreatePayment(orderId: string) {
    const findPaymentPayload = {
      orderId,
      status: PaymentStatusEnum.PENDING,
    };

    const existingPayment = await paymentRepository.findPayment({
      where: findPaymentPayload,
    });

    if (existingPayment) return existingPayment;

    const order = await orderService.getOrderById(orderId);

    if (!order || order.data === null)
      throw new AppError(
        httpStatusCode.NOT_FOUND,
        orderMessages.ORDER_NOT_FOUND
      );

    try {
      return await this.createPayment(order.data);
    } catch (error) {
      if ((error as any).code === prismaConstant.DUBLICATE) {
        return await paymentRepository.findPayment({
          where: findPaymentPayload,
        });
      }
      throw error;
    }
  }

  public async createPaymentMethod(data: CreatePaymentMethodDTO) {
    let existingMethod:GetPaymentMethod[]=[];
    if(data.upiId){
      existingMethod = await paymentRepository.getPaymentMethod({userId:data.userId, upiId:data.upiId});
    }else if(data.cardLast4 && data.cardExpMonth && data.cardExpYear){
      existingMethod = await paymentRepository.getPaymentMethod({userId:data.userId, cardLast4:data.cardLast4, cardExpMonth:data.cardExpMonth, cardExpYear:data.cardExpYear});
    }
    if(existingMethod && existingMethod.length>0){
      throw new AppError(httpStatusCode.CONFLICT,paymentMethodMessages.PAYMENT_METHOD_ALREADY_EXISTS);
    }
    return await paymentRepository.createPaymentMethod(data);
  }

  public async getPaymentMethods(filter:PaymentMethodFilter ):Promise<GetPaymentMethod[]> {
    return await paymentRepository.getPaymentMethod({userId:filter.userId});
  }

  async getShopEarnings(query: {
    shopId: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const { page, limit, sort } = getPaginationOptions(query);
    const sortField = Object.keys(sort)[0];
    const sortOrder = sort[sortField];

    const where: Prisma.PaymentWhereInput = {
      status: PaymentStatusEnum.COMPLETED,
    };

    if (query.shopId) where.shopId = query.shopId;

    if (query.startDate || query.endDate) {
      where.createdAt = {};
      if (query.startDate) where.createdAt.gte = new Date(query.startDate);
      if (query.endDate) where.createdAt.lte = new Date(query.endDate);
    }

    //Get paginated list of unique payment dates
    const { dates, totalDays } = await paymentRepository.findUniquePaymentDatesPaginated({
      where,
      page,
      limit,
      sortOrder,
    });

    // Get all payments for those dates only
    const payments = await paymentRepository.findPaymentsByDates({
      where,
      dates,
      sortOrder,
    });

    // Group & summarize by date
  const dailyGroups = dates.map((date) => {
    const paymentsForDate = payments.filter(
      (p) => p.createdAt.toISOString().split('T')[0] === date
    );

    let grossAmount = 0;
    let totalTax = 0;
    let convenienceFee = 0;  // sum of platformFee and cartHandlingFee
    const commission = 0; // placeholder until commission integration
    let shopEarning = 0;
    const totalOrders = paymentsForDate.length;

    for (const p of paymentsForDate) {
      const deliveryFee = p.deliveryFee || 0;
      const platformFee = p.platformFee || 0;
      const cartHandlingFee = p.cartHandlingFee || 0;
      const taxes = p.taxAmount || 0;

      grossAmount += p.amount;
      totalTax += taxes;
      convenienceFee += platformFee + cartHandlingFee;
      shopEarning += p.amount - (deliveryFee + platformFee + cartHandlingFee);
    }

    return {
      date,
      grossAmount,
      totalTax,
      convenienceFee,
      commission,
      shopEarning,
      totalOrders,
    };
  });

  // Compute totals for the entire period
  const totalEarnings = dailyGroups.reduce((sum, d) => sum + d.shopEarning, 0);
  const totalGross = dailyGroups.reduce((sum, d) => sum + d.grossAmount, 0);
  const totalTax = dailyGroups.reduce((sum, d) => sum + d.totalTax, 0);
  const totalConvenience = dailyGroups.reduce((sum, d) => sum + d.convenienceFee, 0);
  const totalOrders = dailyGroups.reduce((sum, d) => sum + d.totalOrders, 0);

  return {
    shopId: query.shopId,
    startDate: query.startDate || null,
    endDate: query.endDate || null,
    summary: {
      totalGross,
      totalTax,
      totalConvenienceFee: totalConvenience,
      totalCommission: 0, // for now
      totalEarnings,
      totalOrders,
      currency: 'INR',
    },
    count: totalDays,
    page,
    limit,
    totalPages: getTotalPages(totalDays, limit),
    dailyGroups,
  };
}

  async getShopBalance ({
  shopId,
  startDate,
  endDate,
  includePending,
  prismaTransaction,
}: GetShopBalanceParams) {
  const dateFilter =
    startDate && endDate
      ? { gte: new Date(startDate), lte: new Date(endDate) }
      : undefined;

  const totalEarnings = await paymentRepository.getTotalEarnings({
    shopId,
    dateFilter,
    prismaTransaction,
  });

  const totalPayouts = await payoutRepository.getTotalPayouts({
    shopId,
    dateFilter,
    includePending,
    prismaTransaction,
  });

  return {
    shopId,
    currency: "INR",
    totalEarnings: totalEarnings ?? 0,
    totalPayouts: totalPayouts ?? 0,
    availableBalance: (totalEarnings ?? 0) - (totalPayouts ?? 0),
  };
};

 /**
   * Helper: Map Razorpay refund status → internal enum
   */
  private mapRefundStatus(gatewayStatus: string) {
    switch (gatewayStatus?.toLowerCase()) {
      case "processed":
      case "completed":
        return RefundStatusEnum.REFUND_COMPLETED;
      case "failed":
        return RefundStatusEnum.REFUND_FAILED;
      case "cancelled":
        return RefundStatusEnum.REFUND_CANCELLED;
      default:
        return RefundStatusEnum.REFUND_INITIATED;
    }
  }
}

export const paymentService = new PaymentService();
