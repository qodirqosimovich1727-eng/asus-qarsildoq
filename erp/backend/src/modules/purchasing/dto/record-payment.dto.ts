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

export class RecordPaymentDto {
  @ApiProperty()
  @IsUUID()
  supplier_id: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  order_id?: string;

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
  @IsString()
  @MaxLength(100)
  reference_number?: string;

  @ApiProperty()
  @IsDateString()
  payment_date: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  tenant_id: string;
}
