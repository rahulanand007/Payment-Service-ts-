import { InvoiceStatusEnum, InvoiceType, PayoutStatusEnum, PayoutTypeEnum, Prisma } from "@prisma/client";
import { prisma } from "../../../../config/database/db.prisma";
import { GetTotalPayoutsParams } from "./payout.types";

export const findPayoutsWithCount = async ({
  where,
  skip,
  take,
  orderBy,
}: {
  where: Prisma.PayoutWhereInput;
  skip: number;
  take: number;
  orderBy: Prisma.PayoutOrderByWithRelationInput;
}) => {
  const [data, totalCount] = await prisma.$transaction([
    prisma.payout.findMany({
      where,
      skip,
      take,
      orderBy,
      include: {
        payoutPayments: {
          include: {
            payment: true,
          },
        },
        invoices: true,
      },
    }),
    prisma.payout.count({ where }),
  ]);

  return { data, totalCount };
};


// Get all completed payments for a shop within a period
export const findCompletedPaymentsForPeriod = async (
  periodStart: Date,
  periodEnd: Date
) => {
  return prisma.payment.findMany({
    where: {
      status: "COMPLETED",
      createdAt: { gte: periodStart, lte: periodEnd },
    },
  });
};

// Create payout + link payments + create invoice in a single transaction
export const createShopPayoutWithRelations = async ({
  shopId,
  periodStart,
  periodEnd,
  amount,
  currency,
  paymentIds,
}: {
  shopId: string;
  periodStart: Date;
  periodEnd: Date;
  amount: number;
  currency: string;
  paymentIds: string[];
}) => {
  return prisma.$transaction(async (tx) => {
    // Create payout
    const payout = await tx.payout.create({
      data: {
        type: PayoutTypeEnum.SHOP,
        shopId,
        periodStart,
        periodEnd,
        amount,
        currency,
        status: PayoutStatusEnum.PENDING,
      },
    });

    // Link payments to payout
    if (paymentIds.length > 0) {
      await tx.payoutPayment.createMany({
        data: paymentIds.map((paymentId) => ({
          payoutId: payout.id,
          paymentId,
        })),
        skipDuplicates: true,
      });
    }

    // Create invoice
    const invoice = await tx.invoice.create({
      data: {
        invoiceNo: `INV-${new Date().getFullYear()}-${Date.now()}`, //NOTE : replace with generator
        type: InvoiceType.PAYOUT,
        amount,
        currency,
        status: InvoiceStatusEnum.GENERATED,
        payoutId: payout.id,
      },
    });

    return { payout, invoice };
  });
};

export const createRiderPayoutWithRelations = async ({
  riderId,
  periodStart,
  periodEnd,
  amount,
  currency,
}: {
  riderId: string;
  periodStart: Date;
  periodEnd: Date;
  amount: number;
  currency: string;
}) => {
  return prisma.$transaction(async (tx) => {
    // Create payout
    const payout = await tx.payout.create({
      data: {
        type: PayoutTypeEnum.RIDER,
        riderId,
        periodStart,
        periodEnd,
        amount,
        currency,
        status: PayoutStatusEnum.PENDING,
      },
    });

    // Create invoice
    const invoice = await tx.invoice.create({
      data: {
        invoiceNo: `INV-${new Date().getFullYear()}-${Date.now()}`,
        type: InvoiceType.PAYOUT,
        amount,
        currency,
        status: InvoiceStatusEnum.GENERATED,
        payoutId: payout.id,
      },
    });

    return { payout, invoice };
  });
};

export const updateManyPayoutStatus = async (
  payoutIds:string[],
  data: Partial<{ status: PayoutStatusEnum; approvedBy: string; approvedAt: Date; cancelledBy: string; cancelledAt: Date; cancellationReason: string, completedBy:string,completedAt:Date}>
)=>{
  return prisma.payout.updateMany({
      where: { id: { in: payoutIds } },
      data,
    });
}

export const findPayoutsByIds = async (payoutIds:string[])=>{
  return prisma.payout.findMany({ where: { id: { in: payoutIds } } })
}

export const getTotalPayouts = async ({
  shopId,
  dateFilter,
  includePending,
  prismaTransaction,
}: GetTotalPayoutsParams): Promise<number | null> => {
  const client = prismaTransaction ?? prisma;

  const statusFilter = includePending
    ? { notIn: [PayoutStatusEnum.FAILED, PayoutStatusEnum.FAILED] }
    : { equals:  PayoutStatusEnum.COMPLETED };

  const result = await client.payout.aggregate({
    where: {
      shopId,
      status: statusFilter,
      ...(dateFilter ? { createdAt: dateFilter } : {}),
    },
    _sum: { amount: true },
  });

  return result._sum.amount;
};
