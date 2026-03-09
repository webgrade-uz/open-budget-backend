import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService) {}

  async getPublicConfig() {
    const [settings, txCount, txSum, txConfirmed] = await Promise.all([
      this.prisma.settings.findUnique({ where: { id: 1 } }),
      this.prisma.transaction.count(),
      this.prisma.transaction.aggregate({ _sum: { amount: true } }),
      this.prisma.transaction.count({ where: { status: 'confirmed' } }),
    ]);

    const totalPaid = (txSum._sum.amount ?? BigInt(0)).toString();
    const successRate = txCount > 0 ? Math.round((txConfirmed / txCount) * 100) : 0;

    return {
      voteAmount: settings.voteAmount,
      bonusAmount: settings.bonusAmount,
      bonusMinVotes: settings.bonusMinVotes,
      grandPrize: settings.grandPrize,
      telegramLink: settings.telegramLink,
      heroVariant: settings.heroVariant,
      stats: {
        votesCount: txCount,
        totalPaid,
        participantsCount: txCount,
        successRate,
      },
    };
  }
}
