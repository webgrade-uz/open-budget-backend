import { Controller, Get, Patch, Body, UseGuards, Request, Query } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UpdateSettingsDto, UpdateStatsDto } from './dto/update-settings.dto';
import { TelegramService } from '../telegram/telegram.service';

@Controller('api/admin')
@UseGuards(JwtAuthGuard)
export class AdminController {
  constructor(
    private adminService: AdminService,
    private telegramService: TelegramService,
  ) {}

  @Get('settings')
  getSettings() {
    return this.adminService.getSettings();
  }

  @Patch('settings')
  updateSettings(@Body() dto: UpdateSettingsDto) {
    return this.adminService.updateSettings(dto);
  }

  @Get('stats')
  getStats() {
    return this.adminService.getStats();
  }

  @Patch('stats')
  updateStats(@Body() dto: UpdateStatsDto) {
    return this.adminService.updateStats(dto);
  }

  @Patch('password')
  changePassword(@Request() req, @Body() body: { currentPassword: string; newPassword: string }) {
    return this.adminService.changePassword(req.user.id, body.currentPassword, body.newPassword);
  }

  @Get('transactions')
  getTransactions(@Query('page') page?: string) {
    return this.telegramService.getTransactions(page ? +page : 1);
  }

  @Get('transactions/summary')
  getTransactionsSummary() {
    return this.telegramService.getSummary();
  }
}
