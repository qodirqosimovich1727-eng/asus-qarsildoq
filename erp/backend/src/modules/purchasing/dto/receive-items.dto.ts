import {
  IsUUID,
  IsNumber,
  IsArray,
  ValidateNested,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class ReceiveItemDto {
  @ApiProperty()
  @IsUUID()
  item_id: string;

  @ApiProperty()
  @IsNumber()
  @Type(() => Number)
  @Min(0.001)
  quantity_received: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  batch_number?: string;
}

export class ReceiveItemsDto {
  @ApiProperty({ type: [ReceiveItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReceiveItemDto)
  items: ReceiveItemDto[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  tenant_id: string;
  received_by: string;
}
