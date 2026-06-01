import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    const message = 'Internal server error';

    const errorMessage =
      exception instanceof Error ? exception.message : 'Unknown error';
    const errorStack =
      exception instanceof Error ? exception.stack : undefined;

    this.logger.error(
      `Unhandled exception: ${errorMessage}`,
      errorStack,
      `${request.method} ${request.url}`,
    );

    const errorResponse = {
      success: false,
      error: {
        statusCode,
        message,
        error: 'Internal Server Error',
        timestamp: new Date().toISOString(),
        path: request.url,
      },
    };

    response.status(statusCode).json(errorResponse);
  }
}
