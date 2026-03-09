import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class UpdateSettingsDto {
  @IsOptional()
  @IsInt()
  @Min(0)
  voteAmount?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  bonusAmount?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  bonusMinVotes?: number;

  @IsOptional()
  @IsString()
  grandPrize?: string;

  @IsOptional()
  @IsString()
  telegramLink?: string;

  @IsOptional()
  @IsInt()
  heroVariant?: number;
}

export class UpdateStatsDto {
  @IsOptional()
  @IsInt()
  @Min(0)
  votesCount?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  totalPaid?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  participantsCount?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  successRate?: number;
}
