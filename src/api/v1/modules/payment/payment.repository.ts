import { PaymentMethodType, PaymentStatusEnum, Prisma } from "@prisma/client";
import { prisma } from "../../../../config/database/db.prisma";
import { CreatePaymentMethodDTO, GetPaymentMethod, GetTotalEarningsParams, PaymentMethodFilter } from "./payment.types";

const createPayment = async (paymentDetails:Prisma.PaymentCreateInput) => {
    const payment = await prisma.payment.create({
        data:paymentDetails
    });
    return payment;
};

// const findPendingByOrderId = async (orderId: string) => {
//   return await prisma.payment.findFirst({
//     where: { orderId, status: PaymentStatusEnum.PENDING },
//   });
// };

const findPayment = async(filters:Prisma.PaymentFindFirstArgs = {})=>{
  const payment = await prisma.payment.findFirst({
    where: filters.where
  })
  return payment
}

export const findPaymentsWithCount = async (
  filters: Prisma.PaymentFindManyArgs
) => {
  const [data, totalCount] = await prisma.$transaction([
    prisma.payment.findMany(filters),
    prisma.payment.count({ where: filters.where }),
  ]);

  return { data, totalCount };
};

export const updatePayment = async (
  paymentId: string,
  update: {
    status: PaymentStatusEnum;
    gatewayOrderId?: string;
    providerRefId?: string;
    method?: string;
    methodId?: string;
  },
  tx: Prisma.TransactionClient = prisma
) => {
  return tx.payment.update({
    where: { id: paymentId },
    data: update,
  });
};

export const upsertCard = async (
  userId: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  card: any,
  tokenId: string,
  tx: Prisma.TransactionClient = prisma
) => {
  return tx.paymentMethod.upsert({
    where: {
      id: tokenId,
    },
    update: {
      cardLast4: card.last4,
      cardBrand: card.network,
      cardExpMonth: card.expiry_month,
      cardExpYear: card.expiry_year,
    },
    create: {
      id: tokenId,
      userId,
      type: PaymentMethodType.CARD,
      cardLast4: card.last4,
      cardBrand: card.network,
      cardExpMonth: card.expiry_month,
      cardExpYear: card.expiry_year,
      cardToken: tokenId,
    },
  });
};





export const findPaymentById = async (paymentId: string) => {
  return prisma.payment.findUnique({ where: { id: paymentId } });
};

export const findPaymentByGatewayOrderId = async (gatewayOrderId: string) => {
  return prisma.payment.findFirst({ where: { gatewayOrderId: gatewayOrderId } });
};

export const createPaymentMethod = async (data: CreatePaymentMethodDTO) => {
  return prisma.paymentMethod.create({
    data: {
      userId: data.userId,
      type: data.type,
      isDefault: true,

      // Card
      cardLast4: data.cardLast4,
      cardBrand: data.cardBrand,
      cardExpMonth: data.cardExpMonth,
      cardExpYear: data.cardExpYear,
      cardToken: data.cardToken,
      cardNickname: data.cardNickname,

      // UPI
      upiId: data.upiId,
      upiProvider: data.upiProvider,

      // Netbanking
      bankName: data.bankName,

      // Wallet
      walletName: data.walletName,
    },
  });
}

export const getPaymentMethod = async (filter: PaymentMethodFilter):Promise<GetPaymentMethod[]> => {
  return prisma.paymentMethod.findMany({ where: filter ,select:{
    id:true,
    userId:true,
    type:true,
    isDefault:false,
    cardLast4:true,
    cardBrand:true,
    cardExpMonth:true,
    cardExpYear:true,
    cardToken:true,
    cardNickname:true,
    upiId:true,
    upiProvider:true,
    bankName:true,
    walletName:true,
  } });
}

export const findCompletedPaymentsForPeriod = async(startDate: Date, endDate: Date, filters?: { shopId?: string })=> {
  const where: Prisma.PaymentWhereInput = {
    status: PaymentStatusEnum.COMPLETED,
    createdAt: {
      gte: startDate,
      lte: endDate,
    },
  };

  if (filters?.shopId) {
    where.shopId = filters.shopId;
  }

  return prisma.payment.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });
}

export const findCompletedPaymentsWithCount = async (params: {
  where: Prisma.PaymentWhereInput;
  skip: number;
  take: number;
  orderBy: Prisma.PaymentOrderByWithRelationInput;
}) => {
  const { where, skip, take, orderBy } = params;

  const [data, totalCount] = await prisma.$transaction([
    prisma.payment.findMany({
      where,
      skip,
      take,
      orderBy,
    }),
    prisma.payment.count({ where }),
  ]);

  return { data, totalCount };
};

// Get paginated list of unique payment dates
export const findUniquePaymentDatesPaginated = async (params: {
  where: Prisma.PaymentWhereInput;
  page: number;
  limit: number;
  sortOrder: 'asc' | 'desc';
}) => {
  const { where, page, limit, sortOrder } = params;

  const allDates = await prisma.payment.groupBy({
    by: ['createdAt'],
    where,
    _count: true,
    orderBy: { createdAt: sortOrder },
  });

  // Convert to YYYY-MM-DD unique list
  const uniqueDates = [
    ...new Set(allDates.map((d) => d.createdAt.toISOString().split('T')[0])),
  ];

  const totalDays = uniqueDates.length;
  const start = (page - 1) * limit;
  const paginatedDates = uniqueDates.slice(start, start + limit);

  return { dates: paginatedDates, totalDays };
};

// Fetch all payments for given dates
export const findPaymentsByDates = async (params: {
  where: Prisma.PaymentWhereInput;
  dates: string[];
  sortOrder: 'asc' | 'desc';
}) => {
  const { where, dates, sortOrder } = params;

  // Build OR condition for date ranges
  where.OR = dates.map((d) => {
    const start = new Date(`${d}T00:00:00.000Z`);
    const end = new Date(`${d}T23:59:59.999Z`);
    return { createdAt: { gte: start, lte: end } };
  });

  return prisma.payment.findMany({
    where,
    orderBy: { createdAt: sortOrder },
  });
};

const getTotalEarnings = async ({
  shopId,
  dateFilter,
  prismaTransaction,
}: GetTotalEarningsParams): Promise<number | null> => {
  const client = prismaTransaction ?? prisma;

  const result = await client.payment.findMany({
  where: {
    shopId,
    status: "COMPLETED",
    ...(dateFilter ? { createdAt: dateFilter } : {}),
  },
  select: {
    amount: true,
    deliveryFee: true,
    platformFee: true,
    cartHandlingFee: true,
  },
});

const totalEarnings = result.reduce(
  (sum, p) => sum + p.amount - (p.deliveryFee || 0) - (p.platformFee || 0) - (p.cartHandlingFee || 0),
  0
);

  return totalEarnings;
};




export const paymentRepository ={
    createPayment,
    updatePayment,
    findPaymentById,
    findPaymentsWithCount,
    findPayment,
    upsertCard,
    createPaymentMethod,
    getPaymentMethod,
    findCompletedPaymentsForPeriod,
    findCompletedPaymentsWithCount,
    findUniquePaymentDatesPaginated,
    findPaymentsByDates,
    getTotalEarnings,
    findPaymentByGatewayOrderId
}
