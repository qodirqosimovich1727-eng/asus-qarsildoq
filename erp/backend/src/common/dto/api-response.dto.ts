import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class MetaDto {
  @ApiProperty()
  timestamp: string;

  @ApiPropertyOptional()
  requestId?: string;
}

export class PaginationMeta {
  @ApiProperty()
  page: number;

  @ApiProperty()
  limit: number;

  @ApiProperty()
  total: number;

  @ApiProperty()
  totalPages: number;

  @ApiProperty()
  hasNextPage: boolean;

  @ApiProperty()
  hasPreviousPage: boolean;
}

export class ApiResponseDto<T> {
  @ApiProperty()
  success: boolean;

  @ApiProperty()
  data: T;

  @ApiProperty()
  meta: MetaDto;
}

export class PaginatedResponseDto<T> {
  @ApiProperty()
  success: boolean;

  @ApiProperty()
  data: T[];

  @ApiProperty()
  pagination: PaginationMeta;

  @ApiProperty()
  meta: MetaDto;
}

export class ErrorResponseDto {
  @ApiProperty()
  success: boolean;

  @ApiProperty()
  error: {
    statusCode: number;
    message: string | string[];
    error: string;
    timestamp: string;
    path: string;
  };
}

export function createSuccessResponse<T>(data: T): ApiResponseDto<T> {
  return {
    success: true,
    data,
    meta: {
      timestamp: new Date().toISOString(),
    },
  };
}

export function createPaginatedResponse<T>(
  data: T[],
  total: number,
  page: number,
  limit: number,
): PaginatedResponseDto<T> {
  const totalPages = Math.ceil(total / limit);
  return {
    success: true,
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
    meta: {
      timestamp: new Date().toISOString(),
    },
  };
}

export function createErrorResponse(
  statusCode: number,
  message: string | string[],
  error: string,
  path: string,
): ErrorResponseDto {
  return {
    success: false,
    error: {
      statusCode,
      message,
      error,
      timestamp: new Date().toISOString(),
      path,
    },
  };
}
