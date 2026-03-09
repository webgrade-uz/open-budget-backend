import { Controller, Get } from '@nestjs/common';
import { SettingsService } from './settings.service';

@Controller('api/settings')
export class SettingsController {
  constructor(private settingsService: SettingsService) {}

  @Get()
  getPublicConfig() {
    return this.settingsService.getPublicConfig();
  }
}
