import { PayoutStatusEnum, PayoutTypeEnum, Prisma } from "@prisma/client";
import { deliveryService } from "../../../../integrations/delivery/delivery.service";
import { getPaginationOptions, getTotalPages } from "../../../../utils/pagination.util";

import { httpStatusCode } from "../../../../constants/common.constants";
import { AppError } from "../../../../error/AppError";
import { payoutMessages } from "./payout.constants";
import * as payoutRepository from './payout.repository';


class PayoutService {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async getAllPayouts(query: any) {
    const { page, limit, sort, skip } = getPaginationOptions(query);

    const where: Prisma.PayoutWhereInput = {};

    if (query.shopId) where.shopId = query.shopId;
    if (query.riderId) where.riderId = query.riderId;
    if (query.status) where.status = query.status as PayoutStatusEnum;
    if (query.type) where.type = query.type as PayoutTypeEnum;

    if (query.startDate || query.endDate) {
      where.createdAt = {};
      if (query.startDate) where.createdAt.gte = new Date(query.startDate);
      if (query.endDate) where.createdAt.lte = new Date(query.endDate);
    }

    const sortField = Object.keys(sort)[0];
    const sortOrder = sort[sortField];

    const orderBy: Prisma.PayoutOrderByWithRelationInput = {
      [sortField]: sortOrder,
    };

    const { data, totalCount } = await payoutRepository.findPayoutsWithCount({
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

  // shop-specific payouts
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async getShopPayouts(shopId: string, query: any) {
    const { page, limit, sort, skip } = getPaginationOptions(query);

    const where: Prisma.PayoutWhereInput = { shopId };

    if (query.status) where.status = query.status as PayoutStatusEnum;
    if (query.type) where.type = query.type as PayoutTypeEnum;

    if (query.startDate || query.endDate) {
      where.createdAt = {};
      if (query.startDate) where.createdAt.gte = new Date(query.startDate);
      if (query.endDate) where.createdAt.lte = new Date(query.endDate);
    }

    const sortField = Object.keys(sort)[0];
    const sortOrder = sort[sortField];

    const orderBy: Prisma.PayoutOrderByWithRelationInput = {
      [sortField]: sortOrder,
    };

    const { data, totalCount } = await payoutRepository.findPayoutsWithCount({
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

  async createShopPayouts(periodStart: Date, periodEnd: Date) {
    // Get completed payments in that period
    const payments = await payoutRepository.findCompletedPaymentsForPeriod(periodStart, periodEnd);

    // Group by shopId
    const shopGroups: Record<string, typeof payments> = {};
    for (const p of payments) {
      if (!shopGroups[p.shopId]) shopGroups[p.shopId] = [];
      shopGroups[p.shopId].push(p);
    }

    const results = [];
    // For each shop, create payout
    for (const [shopId, shopPayments] of Object.entries(shopGroups)) {
      const totalAmount = shopPayments.reduce((sum, p) => sum + p.amount, 0);
      const paymentIds = shopPayments.map((p) => p.id);

      const result = await payoutRepository.createShopPayoutWithRelations({
        shopId,
        periodStart,
        periodEnd,
        amount: totalAmount,
        currency: "INR",
        paymentIds,
      });

      results.push(result);
    }

    return results;
  };

  async createRiderPayouts(periodStart: Date, periodEnd: Date) {
    const riderEarnings = await deliveryService.getRiderEarnings(periodStart,periodEnd);
    if(riderEarnings.length===0){
      throw new AppError(httpStatusCode.BAD_REQUEST, payoutMessages.NO_RIDER_EARNINGS_FOUND)
    }

    const results = []

    for (const rider of riderEarnings) {
      const { riderId, totalEarnings, earnings } = rider;

      // get earning IDs for traceability
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const earningIds = earnings.map((e: any) => e._id);

      const result = await payoutRepository.createRiderPayoutWithRelations({  //NOTE - later change this to contain payment link to paymentID
        riderId,
        periodStart,
        periodEnd,
        amount: totalEarnings,
        currency: "INR",
      });

      results.push(result);
    }

    return results;
  }

  async approvePayouts(payoutIds: string[], adminUserId: string) {
    const now = new Date();
    await payoutRepository.updateManyPayoutStatus(payoutIds, {
      status: PayoutStatusEnum.APPROVED,
      approvedBy: adminUserId,
      approvedAt: now,
    });
    return payoutRepository.findPayoutsByIds(payoutIds);
  }

  async rejectPayouts(payoutIds: string[], adminUserId: string, reason: string) {
    const now = new Date();
    await payoutRepository.updateManyPayoutStatus(payoutIds, {
      status: PayoutStatusEnum.FAILED,
      cancelledBy: adminUserId,
      cancelledAt: now,
      cancellationReason: reason,
    });
    return payoutRepository.findPayoutsByIds(payoutIds);
  }

  async completePayouts(payoutIds: string[], adminUserId: string) {
    const now = new Date();

    await payoutRepository.updateManyPayoutStatus(payoutIds, {
      status: PayoutStatusEnum.COMPLETED,
      completedBy: adminUserId,
      completedAt: now,
    });

    // Return updated records for confirmation
    return payoutRepository.findPayoutsByIds(payoutIds);
  }

}

export const payoutService = new PayoutService();
