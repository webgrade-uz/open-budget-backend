import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  await prisma.settings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      voteAmount: 5000,
      bonusAmount: 25000,
      bonusMinVotes: 10,
      grandPrize: 'iPhone 17',
      telegramLink: 'https://t.me/ncrmdbbot',
      heroVariant: 1,
    },
  });

  await prisma.stats.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      votesCount: 24817,
      totalPaid: 117350000n,
      participantsCount: 9243,
      successRate: 97,
    },
  });

  const passwordHash = await bcrypt.hash('admin123', 10);
  await prisma.admin.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      passwordHash,
    },
  });

  console.log('Seed completed: admin/admin123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
