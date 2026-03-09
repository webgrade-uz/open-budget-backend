import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateSettingsDto, UpdateStatsDto } from './dto/update-settings.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getSettings() {
    return this.prisma.settings.findUnique({ where: { id: 1 } });
  }

  async updateSettings(dto: UpdateSettingsDto) {
    return this.prisma.settings.update({
      where: { id: 1 },
      data: dto,
    });
  }

  async getStats() {
    const stats = await this.prisma.stats.findUnique({ where: { id: 1 } });
    return {
      ...stats,
      totalPaid: stats.totalPaid.toString(),
    };
  }

  async changePassword(adminId: number, currentPassword: string, newPassword: string) {
    const admin = await this.prisma.admin.findUnique({ where: { id: adminId } });
    const valid = await bcrypt.compare(currentPassword, admin.passwordHash);
    if (!valid) throw new BadRequestException('Joriy parol noto\'g\'ri');
    const passwordHash = await bcrypt.hash(newPassword, 10);
    await this.prisma.admin.update({ where: { id: adminId }, data: { passwordHash } });
    return { message: 'Parol o\'zgartirildi' };
  }

  async updateStats(dto: UpdateStatsDto) {
    const data: any = { ...dto };
    if (dto.totalPaid !== undefined) {
      data.totalPaid = BigInt(dto.totalPaid);
    }
    const stats = await this.prisma.stats.update({
      where: { id: 1 },
      data,
    });
    return {
      ...stats,
      totalPaid: stats.totalPaid.toString(),
    };
  }
}
