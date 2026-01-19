import { Prisma } from "@prisma/client";

export interface OrderCreatedEventPayload {
  orderId: string;
  userId: string;
  shopId: string;
  amount: number;
  correlationId: string;
  paymentStatus: string;
  orderStatus: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  taxes: any;
  deliveryFee: number;
  platformFee: number;
  cartHandlingFee: number;
  items: {
    productId: string;
    productName: string;
    productImage?: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    productDiscount?: number;
    variantId?: string;
  }[];
}

export interface QueryParamsPayment {
  page?: string;
  limit?: string;
  sort?: string;
  shopId?: string;
  userId?: string;
  status?: string;
  provider?: string;
  startDate?: string;
  endDate?: string;
}

// types/payment-method.ts

export type PaymentMethodType = "CARD" | "UPI" | "NETBANKING" | "WALLET";

export interface CreatePaymentMethodDTO {
  userId: string;
  type: PaymentMethodType;

  cardLast4?: string;
  cardBrand?: string;              // VISA / MasterCard / RuPay
  cardExpMonth?: number;
  cardExpYear?: number;
  cardToken?: string;
  cardNickname?: string;

  upiId?: string;
  upiProvider?: string;

  bankName?: string;
  walletName?: string;
}

export interface PaymentMethodFilter {
  userId?: string;
  type?: PaymentMethodType;

  cardLast4?: string;
  cardBrand?: string;              // VISA / MasterCard / RuPay
  cardExpMonth?: number;
  cardExpYear?: number;
  cardToken?: string;
  cardNickname?: string;

  upiId?: string;
  upiProvider?: string;

  bankName?: string;
  walletName?: string;
}

export interface GetPaymentMethod {
  userId: string;
  type: PaymentMethodType;

  cardLast4?: string | null;
  cardBrand?: string | null;              // VISA / MasterCard / RuPay
  cardExpMonth?: number | null;
  cardExpYear?: number | null;
  cardToken?: string  | null;
  cardNickname?: string | null;

  upiId?: string | null;
  upiProvider?: string | null;

  bankName?: string | null;
  walletName?: string   | null;
}

export interface GetTotalEarningsParams {
  shopId: string;
  dateFilter?: { gte: Date; lte: Date };
  prismaTransaction?: Prisma.TransactionClient;
}

export interface GetShopBalanceParams {
  shopId: string;
  startDate?: string;
  endDate?: string;
  includePending: boolean;
  prismaTransaction?: Prisma.TransactionClient; // optional Prisma transaction
}
