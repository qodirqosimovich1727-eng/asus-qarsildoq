import { IsString, IsOptional, IsBoolean, IsArray, Length } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Permission } from '../entities/permission.enum';

export class UpdateRoleDto {
  @ApiPropertyOptional({ example: 'Updated Role Name' })
  @IsOptional()
  @IsString()
  @Length(2, 100)
  name?: string;

  @ApiPropertyOptional({ example: 'Updated description' })
  @IsOptional()
  @IsString()
  @Length(0, 500)
  description?: string;

  @ApiPropertyOptional({ description: 'Updated permissions array' })
  @IsOptional()
  @IsArray()
  permissions?: Permission[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  is_default?: boolean;
}
