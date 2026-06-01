import {
  IsUUID,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class TransferStockDto {
  @ApiProperty()
  @IsUUID()
  product_id: string;

  @ApiProperty()
  @IsUUID()
  from_warehouse_id: string;

  @ApiProperty()
  @IsUUID()
  to_warehouse_id: string;

  @ApiProperty()
  @IsNumber()
  @Type(() => Number)
  @Min(0.001)
  quantity: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  batch_number?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  tenant_id: string;
  performed_by: string;
}
