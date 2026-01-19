import axios from "axios";
import Razorpay from "razorpay";
import { httpStatusCode } from "../../constants/common.constants";
import { paymentMessages } from "../../constants/payment.constants";
import { AppError } from "../../error/AppError";

const razorpayInstance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export const RazorpayGateway = {
  createOrder: async ({ amount, currency, receipt,upiId }: {
    amount: number;  //REVIEW - Need to be in paise
    currency: string;
    receipt: string;
    upiId?:string
  }) => {
    const paymentObject : {amount:number,currency:string,receipt:string,vpa?:string,method?:string} = {
      amount,
      currency,
      receipt,
    }

    if(upiId){
      const razorpayMode = process.env.RAZORPAY_KEY_ID?.split("_")[1];
      if(razorpayMode === "test"){
        throw new AppError(
                httpStatusCode.BAD_REQUEST,
                paymentMessages.CANT_INITIATE_PAYMENT_WITH_VPA_IN_TEST_MODE
              );
      }
      paymentObject.method = "upi";
      paymentObject.vpa = upiId;
    }

    const order = await razorpayInstance.orders.create({
      amount,
      currency,
      receipt,
    });
    if (order && upiId) {
      await RazorpayApis.createUpiPayment(order.id, amount, currency, upiId!);
    }
    return {
      gatewayOrderId: order.id,
      amount: order.amount,
      currency: order.currency,
      receipt: order.receipt,
    };
  },

  initiateRefund: async ({
    paymentRefId,
    amount,
    currency,
    reason,
  }: {
    paymentRefId: string;  //providerRefId
    amount: number;
    currency: string;
    reason?: string;
  }) => {
    try {
      // Build refund payload
      const refundPayload: Record<string, any> = {
        amount: Math.round(amount),
        speed: "normal",
        notes: reason ? { reason } : {},
      };

      if (reason) {
        refundPayload.notes = { reason };
      }

      const refundResponse = await razorpayInstance.payments.refund(
        paymentRefId,
        refundPayload,
      );

      if (!refundResponse || !refundResponse.id) {
        throw new AppError(
          httpStatusCode.BAD_REQUEST,
          "Refund initiation failed — invalid Razorpay response"
        );
      }

      return {
        refundId: refundResponse.id, // Razorpay refund ID
        paymentRefundId: refundResponse.id,
        amount: refundResponse.amount,
        status: refundResponse.status,
      };
    } catch (error: any) {
      console.log(error,"---------==")
      throw new AppError(
        httpStatusCode.BAD_REQUEST,
        `Razorpay refund failed: ${error.message || error.toString()}`
      );
    }
  },
};

class RazorpayApis {
  static createUpiPayment = async (
    orderId: string,
    amount: number,
    currency: string,
    upiId: string
  ) => {
    try {
      const response = await axios.post(
        "https://api.razorpay.com/v1/payments",
        {
          amount,
          currency,
          order_id: orderId,
          method: "upi",
          vpa: upiId,
        },
        {
          auth: {
            username: process.env.RAZORPAY_KEY_ID!,
            password: process.env.RAZORPAY_KEY_SECRET!,
          },
        }
      );

      return response.data;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error("Error creating UPI payment:", error);
      throw new Error(error.response?.data?.error?.description || "Failed to create UPI payment");
    }
  };
}

export default RazorpayApis;

