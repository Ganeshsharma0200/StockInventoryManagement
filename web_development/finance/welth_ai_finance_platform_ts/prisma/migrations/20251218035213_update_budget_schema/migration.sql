/*
  Warnings:

  - You are about to drop the column `amount` on the `Budget` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[userId,category,month]` on the table `Budget` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `category` to the `Budget` table without a default value. This is not possible if the table is not empty.
  - Added the required column `limit` to the `Budget` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "Budget_userId_month_key";

-- AlterTable
ALTER TABLE "Budget" 
ADD COLUMN     "category" TEXT DEFAULT 'Other',
ADD COLUMN     "limit" DOUBLE PRECISION DEFAULT 0,
ADD COLUMN     "spent" DOUBLE PRECISION NOT NULL DEFAULT 0;

-- Update existing rows
UPDATE "Budget" SET "category" = 'Other', "limit" = COALESCE("amount", 0) WHERE "category" = 'Other';

-- Drop the old column
ALTER TABLE "Budget" DROP COLUMN "amount";

-- Make columns NOT NULL after data migration
ALTER TABLE "Budget" ALTER COLUMN "category" SET NOT NULL;
ALTER TABLE "Budget" ALTER COLUMN "limit" SET NOT NULL;

-- CreateIndex
CREATE INDEX "Budget_month_idx" ON "Budget"("month");

-- CreateIndex
CREATE UNIQUE INDEX "Budget_userId_category_month_key" ON "Budget"("userId", "category", "month");
