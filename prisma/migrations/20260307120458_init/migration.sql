-- CreateTable
CREATE TABLE "Settings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "voteAmount" INTEGER NOT NULL DEFAULT 5000,
    "bonusAmount" INTEGER NOT NULL DEFAULT 25000,
    "bonusMinVotes" INTEGER NOT NULL DEFAULT 10,
    "grandPrize" TEXT NOT NULL DEFAULT 'iPhone 17',
    "telegramLink" TEXT NOT NULL DEFAULT 'https://t.me/ncrmdbbot',
    "heroVariant" INTEGER NOT NULL DEFAULT 1,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Stats" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "votesCount" INTEGER NOT NULL DEFAULT 24817,
    "totalPaid" BIGINT NOT NULL DEFAULT 117350000,
    "participantsCount" INTEGER NOT NULL DEFAULT 9243,
    "successRate" INTEGER NOT NULL DEFAULT 97,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Stats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Admin" (
    "id" SERIAL NOT NULL,
    "username" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Admin_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Admin_username_key" ON "Admin"("username");
