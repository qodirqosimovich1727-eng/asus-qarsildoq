import {
  IsUUID,
  IsNumber,
  IsString,
  IsOptional,
  IsDateString,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class RecordDebtPaymentDto {
  @ApiProperty()
  @IsUUID()
  debt_id: string;

  @ApiProperty()
  @IsNumber()
  @Type(() => Number)
  @Min(0.01)
  amount: number;

  @ApiProperty()
  @IsString()
  @MaxLength(50)
  payment_method: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  account_id?: string;

  @ApiProperty()
  @IsDateString()
  payment_date: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  tenant_id: string;
}
