/*
  Warnings:

  - You are about to drop the column `age` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `User` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[username]` on the table `User` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `username` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "Subscription" AS ENUM ('Free', 'Premium');

-- CreateEnum
CREATE TYPE "Network" AS ENUM ('Sepolia', 'Ethereum', 'Base', 'BaseSepolia');

-- AlterTable
ALTER TABLE "User" DROP COLUMN "age",
DROP COLUMN "isActive",
ADD COLUMN     "username" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "SubscriptionApiKey" (
    "id" SERIAL NOT NULL,
    "apikeyiv" TEXT NOT NULL,
    "apikeyencryptedkey" TEXT NOT NULL,
    "apikeyhashedkey" TEXT NOT NULL,
    "subscription" "Subscription" NOT NULL DEFAULT 'Free',
    "apicount" JSONB[],
    "userId" INTEGER NOT NULL,

    CONSTRAINT "SubscriptionApiKey_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Wallet" (
    "id" SERIAL NOT NULL,
    "addresses" TEXT[],
    "network" "Network" NOT NULL DEFAULT 'Sepolia',

    CONSTRAINT "Wallet_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RefreshToken" (
    "id" SERIAL NOT NULL,
    "token" TEXT NOT NULL,
    "expiredat" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,

    CONSTRAINT "RefreshToken_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SubscriptionApiKey_userId_key" ON "SubscriptionApiKey"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

-- AddForeignKey
ALTER TABLE "SubscriptionApiKey" ADD CONSTRAINT "SubscriptionApiKey_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RefreshToken" ADD CONSTRAINT "RefreshToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
