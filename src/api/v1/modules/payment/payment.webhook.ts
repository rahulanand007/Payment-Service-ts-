import { Request, Response } from "express";
import { paymentService } from "./payment.service";
import { httpStatusCode } from "../../../../constants/common.constants";
import { sendResponse } from "../../../../utils/sendResponse";
import logger from "../../../../logger";
import { paymentEvents } from "../../../../constants/payment.constants";
import { verifySignature } from "../../../../utils/payment.utils";

//TODO - Need to capture more payment events
export const razorpayWebhookHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const razorpaySignature = req.headers["x-razorpay-signature"];
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET as string;

    if (
      !razorpaySignature ||
      !verifySignature(req.body, razorpaySignature as string, webhookSecret)
    ) {
      logger.warn("Invalid Razorpay webhook signature");
      sendResponse(res, {
        success: false,
        statusCode: httpStatusCode.BAD_REQUEST,
        message: "Invalid signature",
      });
      return
    }

    const event = req.body;
    console.log(event?.payload)
    logger.info("Parsed Webhook Event:", event?.payload);
    switch (event.event) {
      case paymentEvents.ORDER_PAID:
        await paymentService.handlePaymentSuccess({...event.payload.payment.entity,receipt:event.payload.order.entity.receipt});
        break;

      case paymentEvents.PAYMENT_FAILED:
        await paymentService.handlePaymentFailure(event.payload.payment.entity);
        break;


      default:
        logger.info(`Unhandled event type: ${event.event}`);
        break;
    }

    sendResponse(res, {
      success: true,
      statusCode: httpStatusCode.OK,
      message: "Webhook handled",
    });

  } catch (err) {
    logger.error("Webhook error:", err);
    sendResponse(res, {
      success: false,
      statusCode: httpStatusCode.INTERNAL_SERVER_ERROR,
      message: "Webhook processing failed",
    });
  }
};

