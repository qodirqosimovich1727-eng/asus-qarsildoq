import {
  IsString,
  IsOptional,
  IsUUID,
  IsNumber,
  IsEnum,
  IsDateString,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ProductionPriority } from '../entities/production-order.entity';

export class CreateProductionOrderDto {
  @ApiProperty()
  @IsUUID()
  bom_id: string;

  @ApiProperty()
  @IsUUID()
  product_id: string;

  @ApiProperty()
  @IsNumber()
  @Type(() => Number)
  @Min(0.001)
  quantity_planned: number;

  @ApiPropertyOptional({ enum: ProductionPriority })
  @IsOptional()
  @IsEnum(ProductionPriority)
  priority?: ProductionPriority;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  planned_start_date?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  planned_end_date?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  warehouse_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  assigned_to?: string;

  tenant_id: string;
}
