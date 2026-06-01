import { IsUUID, IsEnum, IsDateString, IsOptional, IsString, IsNumber, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { LeaveType } from '../entities/leave-request.entity';

export class CreateLeaveRequestDto {
  @ApiProperty()
  @IsUUID()
  employee_id: string;

  @ApiProperty({ enum: LeaveType })
  @IsEnum(LeaveType)
  type: LeaveType;

  @ApiProperty()
  @IsDateString()
  start_date: string;

  @ApiProperty()
  @IsDateString()
  end_date: string;

  @ApiProperty()
  @IsNumber()
  @Type(() => Number)
  @Min(0.5)
  days_count: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reason?: string;

  tenant_id: string;
}
