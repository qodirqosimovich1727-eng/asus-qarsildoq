import {
  IsString,
  IsOptional,
  IsEnum,
  IsUUID,
  IsNumber,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { MovementType, MovementReferenceType } from '../entities/inventory-movement.entity';

export class CreateMovementDto {
  @ApiProperty({ enum: MovementType })
  @IsEnum(MovementType)
  type: MovementType;

  @ApiProperty()
  @IsUUID()
  product_id: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  from_warehouse_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  to_warehouse_id?: string;

  @ApiProperty()
  @IsNumber()
  @Type(() => Number)
  @Min(0.001)
  quantity: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  unit_cost?: number;

  @ApiPropertyOptional({ enum: MovementReferenceType })
  @IsOptional()
  @IsEnum(MovementReferenceType)
  reference_type?: MovementReferenceType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  reference_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  batch_number?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  serial_number?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  tenant_id: string;
  performed_by: string;
}
