import { IsUUID, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CloseSessionDto {
  @ApiProperty()
  @IsUUID()
  session_id: string;

  @ApiProperty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  closing_cash: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}
