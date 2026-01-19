import { z } from "zod";

export const approvePayoutsValidator = {
    body:z.object({
        payoutIds: z.array(z.string().cuid()).min(1, "At least one payout ID is required"),
        adminUserId: z.string().min(1, "Admin user ID is required"),
    })
};

export const rejectPayoutsValidator = {
    body:z.object({
        payoutIds: z.array(z.string().cuid()).min(1, "At least one payout ID is required"),
        reason: z.string().min(5, "Rejection reason is required"),
        adminUserId: z.string().min(1, "Admin user ID is required"),
    })
}

export const runSchedulerValidator = {
  query: z.object({
    type: z.enum(["shop", "rider"], {
      required_error: "type is required",
      invalid_type_error: "type must be either 'shop' or 'rider'",
    }),
  }),
};

export const getShopPayoutsZodSchema = {
  params: z.object({
    shopId: z.string().min(1, "Invalid shopId"),
  }),
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
    sortBy: z.string().optional().default("createdAt"),
    sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    status: z.string().optional(),
    type: z.string().optional(),
  }),
};


export const completePayoutsZodValidator = {
  body: z.object({
    payoutIds: z.array(z.string().cuid()).min(1, "At least one payout ID is required"),
    adminUserId: z.string().min(1, "Admin user ID is required"),
  }),
};
