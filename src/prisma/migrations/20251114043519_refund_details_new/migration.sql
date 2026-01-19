-- AlterTable
ALTER TABLE "Payout" ADD COLUMN     "completedAt" TIMESTAMP(3),
ADD COLUMN     "completedBy" TEXT;
