/*
  Warnings:

  - Added the required column `variantId` to the `GiftProduct` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "GiftProduct" ADD COLUMN     "variantId" TEXT NOT NULL;
