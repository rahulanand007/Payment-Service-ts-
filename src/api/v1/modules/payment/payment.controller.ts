import { Request, Response } from "express";
import { httpStatusCode } from "../../../../constants/common.constants";
import { paymentMessages, paymentMethodMessages, UPI_APPS } from "../../../../constants/payment.constants";
import { sendResponse } from "../../../../utils/sendResponse";
import { paymentService } from "./payment.service";

const createPayment = async (req: Request, res: Response): Promise<void> => {
  const payment = await paymentService.createPayment(req.body);

  sendResponse(res, {
    success: true,
    statusCode: httpStatusCode.CREATED,
    message: paymentMessages.PAYMENT_CREATED,
    data: payment,
  });
};

const initiatePayment = async (req: Request, res: Response) => {
  const { orderId,upiId } = req.body;
  const result = await paymentService.initiatePayment(orderId,upiId);

  sendResponse(res, {
    success: true,
    statusCode: httpStatusCode.CREATED,
    message: paymentMessages.PAYMENT_INITIATED,
    data: result,
  });
};

const initiateRefund = async (req: Request, res: Response) => {
  const { paymentId,orderId, amount, reason } = req.body;

  const result = await paymentService.initiateRefund({paymentId,orderId, amount, reason});

  sendResponse(res, {
    success: true,
    statusCode: httpStatusCode.CREATED,
    message: paymentMessages.REFUND_INITIATED,
    data: result,
  });
};

const getAllPayments = async(req: Request, res: Response) => {
  const payments = await paymentService.getAllPayments(req.query);

  sendResponse(res,{
    success:true,
    statusCode:httpStatusCode.OK,
    message: paymentMessages.PAYMENTS_FOUND,
    data: payments
  })
}

const getPaymentByOrderId = async(req: Request, res: Response) => {
  const {orderId} = req.params
  const payment = await paymentService.getPaymentByOrderId(orderId);

  sendResponse(res,{
    success:true,
    statusCode:httpStatusCode.OK,
    message: paymentMessages.PAYMENT_FOUND,
    data: payment
  })
}

const getPaymentByPaymentId = async(req: Request, res: Response) => {
  const {paymentId} = req.params
  const payment = await paymentService.getPaymentByPaymentId(paymentId);

  sendResponse(res,{
    success:true,
    statusCode:httpStatusCode.OK,
    message: paymentMessages.PAYMENT_FOUND,
    data: payment
  })
}

const registerPaymentMethod = async(req: Request, res: Response) => {
  const {userId,type, cardLast4, cardBrand, cardExpMonth, cardExpYear, cardToken, cardNickname, upiId, upiProvider, bankName, walletName} = req.body
  const payment = await paymentService.createPaymentMethod({userId,upiId,upiProvider,type, cardLast4, cardBrand, cardExpMonth, cardExpYear, cardToken, cardNickname, bankName, walletName});

  sendResponse(res,{
    success:true,
    statusCode:httpStatusCode.CREATED,
    message: paymentMethodMessages.PAYMENT_METHOD_CREATED,
    data: payment
  })
}

const getPaymentMethods = async(req: Request, res: Response) => {
  const {userId} = req.query;
  const paymentMethods = await paymentService.getPaymentMethods({userId:userId as string});

  sendResponse(res,{
    success:true,
    statusCode:httpStatusCode.OK,
    message: paymentMethodMessages.PAYMENT_METHOD_PAGE_FETCHED,
    data: { apps :UPI_APPS, savedPaymentMethods : paymentMethods}
  })
}

const getShopEarnings = async (req: Request, res: Response) => {
  const query = req.query as {
    shopId: string;
    startDate?: string;
    endDate?: string;
    page?: string;
    limit?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  };

  const earnings = await paymentService.getShopEarnings({
    shopId: query.shopId,
    startDate: query.startDate,
    endDate: query.endDate,
    page: query.page ? Number(query.page) : undefined,
    limit: query.limit ? Number(query.limit) : undefined,
    sortBy: query.sortBy,
    sortOrder: query.sortOrder,
  });

  sendResponse(res, {
    success: true,
    statusCode: httpStatusCode.OK,
    message: paymentMessages.EARNINGS_FOUND,
    data: earnings,
  });
}

 const getShopBalance = async (req: Request, res: Response) => {
   const { shopId, startDate, endDate, includePending } = req.query as Record<string, string>;


  const balance = await paymentService.getShopBalance({
    shopId,
    startDate,
    endDate,
    includePending: includePending === 'true',
  });

  sendResponse(res, {
    success: true,
    statusCode: httpStatusCode.OK,
    message: paymentMessages.BALANCE_FOUND,
    data: balance,
  });
};

export const paymentController = {
  createPayment,
  initiatePayment,
  initiateRefund,
  getAllPayments,
  getPaymentByOrderId,
  getPaymentByPaymentId,
  registerPaymentMethod,
  getPaymentMethods,
  getShopEarnings,
  getShopBalance,
};
