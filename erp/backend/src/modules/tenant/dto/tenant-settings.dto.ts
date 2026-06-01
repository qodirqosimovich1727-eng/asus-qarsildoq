import { IsString, IsOptional, IsArray } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class TenantSettingsDto {
  @ApiPropertyOptional({ description: 'Currency code (e.g., USD, EUR)' })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiPropertyOptional({ description: 'IANA timezone (e.g., America/New_York)' })
  @IsOptional()
  @IsString()
  timezone?: string;

  @ApiPropertyOptional({ description: 'Language code (e.g., en, fr)' })
  @IsOptional()
  @IsString()
  language?: string;

  @ApiPropertyOptional({ description: 'List of enabled module names' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  modules_enabled?: string[];
}
