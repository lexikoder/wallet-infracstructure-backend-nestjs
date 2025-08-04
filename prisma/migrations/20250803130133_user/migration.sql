/*
  Warnings:

  - A unique constraint covering the columns `[apikeyhashedkey]` on the table `SubscriptionApiKey` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "SubscriptionApiKey_apikeyhashedkey_key" ON "SubscriptionApiKey"("apikeyhashedkey");
