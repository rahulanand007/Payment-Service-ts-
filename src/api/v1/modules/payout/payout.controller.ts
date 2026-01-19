import { Request, Response } from "express";
import { httpStatusCode } from "../../../../constants/common.constants";
import logger from "../../../../logger";
import { sendResponse } from "../../../../utils/sendResponse";
import { payoutService } from "./payout.service";
import { payoutMessages } from "./payout.constants";

export const getAllPayouts = async (req: Request, res: Response) => {
  const result = await payoutService.getAllPayouts(req.query);

  sendResponse(res, {
    success: true,
    statusCode: httpStatusCode.OK,
    message: "Payouts retrieved successfully",
    data: result,
  });
};

export const getShopPayouts = async (req: Request, res: Response) => {
  const { shopId } = req.params;
  const result = await payoutService.getShopPayouts(shopId, req.query);

  sendResponse(res, {
    success: true,
    statusCode: httpStatusCode.OK,
    message: "Shop payouts retrieved successfully",
    data: result,
  });
};

export const runSchedulerManually = async (req: Request, res: Response) => {
  const { type } = req.query;

  const now = new Date();
  let results: unknown[] = [];

  if (type === "shop") {
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);

    results = await payoutService.createShopPayouts(yesterday, now);
    logger.info(`[Manual Scheduler] Shop payouts created: ${results.length}`);
  } else if (type === "rider") {
    const startOfMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

    results = await payoutService.createRiderPayouts(startOfMonth, endOfMonth);
    logger.info(`[Manual Scheduler] Rider payouts created: ${results.length}`);
  }
  sendResponse(res,{
    success:true,
    statusCode: httpStatusCode.OK,
    message: `Manual scheduler for ${type} executed`,
    data: results
  })
}

export const approvePayouts = async (req: Request, res: Response) => {
  const { payoutIds, adminUserId } = req.body;

  const updatedPayouts = await payoutService.approvePayouts(payoutIds, adminUserId);

  sendResponse(res, {
    success: true,
    statusCode: httpStatusCode.OK,
    message: payoutMessages.PAYOUTS_APPROVED,
    data: updatedPayouts,
  });
};

export const rejectPayouts = async (req: Request, res: Response) => {
  const { payoutIds, reason, adminUserId } = req.body;

  const updatedPayouts = await payoutService.rejectPayouts(payoutIds, adminUserId, reason);

  sendResponse(res, {
    success: true,
    statusCode: httpStatusCode.OK,
    message: payoutMessages.PAYOUTS_REJECTED,
    data: updatedPayouts,
  });
};

export const completePayouts = async (req: Request, res: Response) => {
  const { payoutIds, adminUserId } = req.body;

  const updatedPayouts = await payoutService.completePayouts(payoutIds, adminUserId);

  sendResponse(res, {
    success: true,
    statusCode: httpStatusCode.OK,
    message: payoutMessages.PAYOUTS_COMPLETED,
    data: updatedPayouts,
  });
};
