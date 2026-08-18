/*
  Warnings:

  - A unique constraint covering the columns `[token]` on the table `tbl_user` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "tbl_user" ADD COLUMN     "token" TEXT,
ADD COLUMN     "tokenExpiry" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "tbl_user_token_key" ON "tbl_user"("token");
