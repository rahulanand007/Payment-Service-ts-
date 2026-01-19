import { Prisma } from "@prisma/client";

export interface GetTotalPayoutsParams {
  shopId: string;
  dateFilter?: { gte: Date; lte: Date };
  includePending: boolean;
  prismaTransaction?: Prisma.TransactionClient;
}
