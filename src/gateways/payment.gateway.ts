import { RazorpayGateway } from './razorpay/razorpay.gateway'

export const PaymentGatewayWrapper = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  createOrder: async (gateway: string, data: any) => {
    switch (gateway) {
      case "razorpay":
        return RazorpayGateway.createOrder(data); //NOTE - add more gateways here
      default:
        throw new Error("Unsupported payment gateway");
    }
  },

  initiateRefund: async (gateway: string, data: any) => {
    switch (gateway) {
      case "razorpay":
        return RazorpayGateway.initiateRefund(data);
      default:
        throw new Error("Unsupported payment gateway");
    }
  },
};
