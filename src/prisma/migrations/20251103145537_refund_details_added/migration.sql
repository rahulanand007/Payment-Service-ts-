-- CreateEnum
CREATE TYPE "RefundStatusEnum" AS ENUM ('REFUND_INITIATED', 'REFUND_COMPLETED', 'REFUND_FAILED', 'REFUND_CANCELLED');

-- AlterTable
ALTER TABLE "Payment" 
ADD COLUMN     "refundCount" INTEGER DEFAULT 0,
ADD COLUMN     "totalRefundedAmount" DOUBLE PRECISION DEFAULT 0;

-- CreateTable
CREATE TABLE "Refund" (
    "id" TEXT NOT NULL,
    "paymentId" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "reason" TEXT,
    "providerRefundId" TEXT,
    "status" "RefundStatusEnum" NOT NULL DEFAULT 'REFUND_INITIATED',
    "initiatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "failedAt" TIMESTAMP(3),
    "metadata" JSONB,

    CONSTRAINT "Refund_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Refund" ADD CONSTRAINT "Refund_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "Payment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
