import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: HttpException, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const statusCode = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    let message: string | string[];
    let error: string;

    if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
      const resp = exceptionResponse as Record<string, unknown>;
      message = (resp.message as string | string[]) || exception.message;
      error = (resp.error as string) || exception.name;
    } else {
      message = exception.message;
      error = exception.name;
    }

    const errorResponse = {
      success: false,
      error: {
        statusCode,
        message,
        error,
        timestamp: new Date().toISOString(),
        path: request.url,
      },
    };

    this.logger.warn(
      `HTTP ${statusCode} ${request.method} ${request.url} - ${JSON.stringify(message)}`,
    );

    response.status(statusCode).json(errorResponse);
  }
}
