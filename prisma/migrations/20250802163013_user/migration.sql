/*
  Warnings:

  - A unique constraint covering the columns `[refreshtoken]` on the table `RefreshToken` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "RefreshToken_refreshtoken_key" ON "RefreshToken"("refreshtoken");
