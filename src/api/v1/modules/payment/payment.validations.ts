import { PaymentMethodType, PaymentStatusEnum } from "@prisma/client";
import { z } from "zod";
import { paymentMethodMessages, paymentZodMessages } from "../../../../constants/payment.constants";


export const orderIdZodSchema = z.object({
  orderId: z.string().min(1, paymentZodMessages.ORDER_ID_REQUIRED),
});

export const initiatePaymentSchema = z.object({
  orderId: z.string().min(1, paymentZodMessages.ORDER_ID_REQUIRED),
  upiId: z.string().optional(),
});

export const paymentIdZodSchema = z.object({
  paymentId: z.string().min(1, "paymentId is required"),
});

const shopIdSchema = z
  .string({ required_error: paymentZodMessages.SHOP_ID_REQUIRED })
  .min(1, paymentZodMessages.SHOP_ID_REQUIRED)
  .refine((val) => /^[a-fA-F0-9]{24}$/.test(val), {
    message: paymentZodMessages.SHOP_ID_INVALID,
  });


export const getAllPaymentsQueryZodSchema = z.object({
  shopId: z.string().optional(),
  userId: z.string().optional(),
  status: z.enum(Object.values(PaymentStatusEnum) as [PaymentStatusEnum, ...PaymentStatusEnum[]]).optional(),
  provider: z.string().optional(),

  startDate: z
  .string()
  .optional()
  .refine((val) => val === undefined || !isNaN(Date.parse(val)), {
    message: "Invalid startDate format",
  }),

endDate: z
  .string()
  .optional()
  .refine((val) => val === undefined || !isNaN(Date.parse(val)), {
    message: "Invalid endDate format",
  }),

  page: z.string().optional(),
  limit: z.string().optional(),

  sortBy: z.string().optional(),

  sortOrder: z
  .enum(["asc", "desc"])
  .optional()
  .default("desc"),
}).strict();


export const registerPaymentMethodZodSchema = {
  params: z.object({}).strict(),
  query: z.object({}).strict(),
  body: z
    .object({
      userId: z.string().min(1, paymentMethodMessages.USER_ID_REQUIRED),
      type: z.nativeEnum(PaymentMethodType, {
        required_error: paymentMethodMessages.PAYMENT_METHOD_TYPE_REQUIRED,
      }),

      // Card details
      cardLast4: z.string().length(4).optional(),
      cardBrand: z.string().optional(),
      cardExpMonth: z.number().min(1).max(12).optional(),
      cardExpYear: z.number().min(new Date().getFullYear()).optional(),
      cardToken: z.string().optional(),
      cardNickname: z.string().optional(),

      // UPI details
      upiId: z.string().optional(),
      upiProvider: z.string().optional(),

      // Netbanking details
      bankName: z.string().optional(),

      // Wallet details
      walletName: z.string().optional(),
    })
    .strict()
    .superRefine((data, ctx) => {
      if (data.type === "CARD") {
        if (!data.cardLast4) {
          ctx.addIssue({
            code: "custom",
            message: paymentMethodMessages.CARD_LAST4_REQUIRED,
            path: ["cardLast4"],
          });
        }
        if (!data.cardExpMonth) {
          ctx.addIssue({
            code: "custom",
            message: paymentMethodMessages.CARD_EXP_MONTH_REQUIRED,
            path: ["cardExpMonth"],
          });
        }
        if (!data.cardExpYear) {
          ctx.addIssue({
            code: "custom",
            message: paymentMethodMessages.CARD_EXP_YEAR_REQUIRED,
            path: ["cardExpYear"],
          });
        }
        if (!data.cardToken) {
          ctx.addIssue({
            code: "custom",
            message: paymentMethodMessages.CARD_TOKEN_REQUIRED,
            path: ["cardToken"],
          });
        }
      } else if (data.type === "UPI") {
        if (!data.upiId) {
          ctx.addIssue({
            code: "custom",
            message: paymentMethodMessages.UPI_ID_REQUIRED,
            path: ["upiId"],
          });
        }
      } else if (data.type === "NETBANKING") {
        if (!data.bankName) {
          ctx.addIssue({
            code: "custom",
            message: paymentMethodMessages.BANK_NAME_REQUIRED,
            path: ["bankName"],
          });
        }
      } else if (data.type === "WALLET") {
        if (!data.walletName) {
          ctx.addIssue({
            code: "custom",
            message: paymentMethodMessages.WALLET_NAME_REQUIRED,
            path: ["walletName"],
          });
        }
      }
    }),
};

export const getPaymentMethodsZodSchema = {
  params: z.object({}).strict(),
  query: z.object({
    userId: z.string().min(1, paymentMethodMessages.USER_ID_REQUIRED),
  }).strict(),
  body: z.object({}).strict()

};

export const getShopEarningsQueryZodSchema = {
  query: z.object({
    shopId: shopIdSchema,

    startDate: z
      .string()
      .refine((val) => !isNaN(Date.parse(val)), { message: paymentZodMessages.INVALID_START_DATE })
      .optional(),

    endDate: z
      .string()
      .refine((val) => !isNaN(Date.parse(val)), { message: paymentZodMessages.INVALID_END_DATE })
      .optional(),

    page: z
      .string()
      .regex(/^\d+$/, paymentZodMessages.INVALID_PAGE)
      .optional(),

    limit: z
      .string()
      .regex(/^\d+$/, paymentZodMessages.INVALID_LIMIT)
      .optional(),

    sortBy: z
      .string()
      .optional()
      .default("createdAt"),

    sortOrder: z
      .enum(["asc", "desc"])
      .optional()
      .default("desc"),
  }),
};

export const getShopBalanceQueryZodSchema = {
  query: z.object({
    shopId: shopIdSchema,
    startDate: z
      .string()
      .refine((val) => !isNaN(Date.parse(val)), { message: paymentZodMessages.INVALID_START_DATE })
      .optional(),
    endDate: z
      .string()
      .refine((val) => !isNaN(Date.parse(val)), { message: paymentZodMessages.INVALID_END_DATE })
      .optional(),
    includePending: z
      .union([z.literal("true"), z.literal("false")])
      .optional()
      .transform((val) => val === "true"),
  }),
};

export const initiateRefundSchema = {
  body: z.object({
    paymentId: z.string().min(1,'paymentId is required'),
    orderId: z.string().min(1, paymentZodMessages.ORDER_ID_REQUIRED),
    amount: z.number().positive("Refund amount must be positive"),
    reason: z.string().optional(),
  }),
};

