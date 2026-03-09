import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TelegramService {
  private readonly logger = new Logger(TelegramService.name);

  constructor(private prisma: PrismaService) {}

  async handleUpdate(update: any) {
    const message = update.channel_post || update.message;
    if (!message || !message.text) return;

    const channelId = String(message.chat.id);
    const allowedChannelId = process.env.TELEGRAM_CHANNEL_ID;

    if (allowedChannelId && channelId !== allowedChannelId) return;

    const parsed = this.parsePaymentMessage(message.text);
    if (!parsed) return;

    try {
      await this.prisma.transaction.upsert({
        where: { messageId: message.message_id },
        update: {},
        create: {
          messageId: message.message_id,
          channelId,
          telegramUserId: parsed.telegramUserId,
          name: parsed.name,
          card: parsed.card,
          amount: BigInt(parsed.amount),
          status: parsed.status,
          rawText: message.text,
        },
      });
      this.logger.log(`Saved transaction: ${parsed.name} — ${parsed.amount}`);
    } catch (e) {
      this.logger.error(`Failed to save transaction: ${e.message}`);
    }
  }

  private parsePaymentMessage(text: string): { name: string; card: string; amount: number; status: string; telegramUserId: string | null } | null {
    if (!text.includes('#tolov')) return null;

    const lines = text.split('\n').map(l => l.trim()).filter(Boolean);

    let name = '';
    let card = '';
    let amount = 0;
    let status = 'confirmed';
    let telegramUserId: string | null = null;

    for (const line of lines) {
      if (line.startsWith('👤')) {
        name = line.replace('👤', '').trim() || 'Noma\'lum';
      } else if (line.startsWith('📱') || line.startsWith('📲')) {
        // "Raqam: 986*****2083" yoki "986*****2083"
        card = line.replace(/^[📱📲]/, '').replace(/^Raqam\s*:\s*/i, '').trim();
      } else if (line.startsWith('💰')) {
        // "Summa: 100000 so'm" yoki "100000 so'm"
        const raw = line.replace('💰', '').replace(/^Summa\s*:\s*/i, '').trim();
        const match = raw.match(/[\d\s]+/);
        if (match) {
          amount = parseInt(match[0].replace(/\s/g, ''), 10) || 0;
        }
      } else if (line.startsWith('🆔')) {
        telegramUserId = line.replace('🆔', '').trim();
      } else if (line.startsWith('✅') || line.startsWith('❌')) {
        status = line.startsWith('✅') ? 'confirmed' : 'failed';
      }
    }

    if (!name && !card && !amount) return null;

    return { name, card, amount, status, telegramUserId };
  }

  async getTransactions(page = 1, limit = 50) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.prisma.transaction.findMany({
        orderBy: { receivedAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.transaction.count(),
    ]);

    return {
      items: items.map(t => ({ ...t, amount: t.amount.toString() })),
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  async getSummary() {
    const [total, sumResult] = await Promise.all([
      this.prisma.transaction.count(),
      this.prisma.transaction.aggregate({ _sum: { amount: true } }),
    ]);

    return {
      total,
      totalAmount: (sumResult._sum.amount || BigInt(0)).toString(),
    };
  }
}
