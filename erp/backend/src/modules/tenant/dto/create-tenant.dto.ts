import { IsString, IsOptional, IsEnum, IsEmail, Length, Matches } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TenantPlan } from '../entities/tenant.entity';

export class CreateTenantDto {
  @ApiProperty({ description: 'Tenant display name' })
  @IsString()
  @Length(2, 255)
  name: string;

  @ApiProperty({ description: 'URL-friendly unique slug' })
  @IsString()
  @Length(2, 100)
  @Matches(/^[a-z0-9-]+$/, {
    message: 'Slug must contain only lowercase letters, numbers, and hyphens',
  })
  slug: string;

  @ApiPropertyOptional({ description: 'Custom domain for tenant' })
  @IsOptional()
  @IsString()
  domain?: string;

  @ApiPropertyOptional({ enum: TenantPlan, description: 'Subscription plan' })
  @IsOptional()
  @IsEnum(TenantPlan)
  plan?: TenantPlan;

  @ApiPropertyOptional({ description: 'Billing email address' })
  @IsOptional()
  @IsEmail()
  billing_email?: string;
}
