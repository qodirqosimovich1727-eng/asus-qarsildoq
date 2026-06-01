import { IsUUID, IsNumber, IsOptional, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class OpenSessionDto {
  @ApiProperty()
  @IsUUID()
  terminal_id: string;

  @ApiProperty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  opening_cash: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  cashier_id?: string;

  tenant_id: string;
}
