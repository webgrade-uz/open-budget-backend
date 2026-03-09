-- CreateTable
CREATE TABLE "Transaction" (
    "id" SERIAL NOT NULL,
    "messageId" INTEGER NOT NULL,
    "channelId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "card" TEXT NOT NULL,
    "amount" BIGINT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'confirmed',
    "rawText" TEXT NOT NULL,
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Transaction_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Transaction_messageId_key" ON "Transaction"("messageId");
