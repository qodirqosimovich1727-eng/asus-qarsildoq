import { IsDateString, IsOptional, IsArray, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CalculatePayrollDto {
  @ApiProperty()
  @IsDateString()
  period_start: string;

  @ApiProperty()
  @IsDateString()
  period_end: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  employee_ids?: string[];

  tenant_id: string;
}
