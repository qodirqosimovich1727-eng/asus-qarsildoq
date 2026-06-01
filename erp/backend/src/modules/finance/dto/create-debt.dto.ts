import {
  IsString,
  IsOptional,
  IsEnum,
  IsUUID,
  IsNumber,
  IsDateString,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { DebtType, DebtCounterpartyType } from '../entities/debt.entity';

export class CreateDebtDto {
  @ApiProperty({ enum: DebtType })
  @IsEnum(DebtType)
  type: DebtType;

  @ApiProperty({ enum: DebtCounterpartyType })
  @IsEnum(DebtCounterpartyType)
  counterparty_type: DebtCounterpartyType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  counterparty_id?: string;

  @ApiProperty()
  @IsString()
  @MaxLength(200)
  counterparty_name: string;

  @ApiProperty()
  @IsNumber()
  @Type(() => Number)
  @Min(0.01)
  amount: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(3)
  currency?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  due_date?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reference_type?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  reference_id?: string;

  tenant_id: string;
}
