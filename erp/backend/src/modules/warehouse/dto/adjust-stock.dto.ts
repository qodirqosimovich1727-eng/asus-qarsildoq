import {
  IsUUID,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class AdjustStockDto {
  @ApiProperty()
  @IsUUID()
  product_id: string;

  @ApiProperty()
  @IsUUID()
  warehouse_id: string;

  @ApiProperty({ description: 'New quantity (absolute value)' })
  @IsNumber()
  @Type(() => Number)
  new_quantity: number;

  @ApiProperty()
  @IsString()
  @MaxLength(500)
  reason: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  tenant_id: string;
  performed_by: string;
}
