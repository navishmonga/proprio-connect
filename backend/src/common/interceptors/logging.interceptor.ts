import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { LoggerService } from '../../shared/services/logger/logger.service.js';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(private readonly logger: LoggerService) {
    this.logger.setContext('HTTP');
  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const requestId = randomUUID();
    const { method, originalUrl, ip } = request;
    const userAgent = request.get('user-agent') || '';
    const startTime = Date.now();

    // Add request ID to headers for tracing
    response.setHeader('X-Request-ID', requestId);

    this.logger.http(`→ ${method} ${originalUrl}`, {
      requestId,
      ip,
      userAgent,
    });

    return next.handle().pipe(
      tap({
        next: () => {
          const duration = Date.now() - startTime;
          const { statusCode } = response;

          this.logger.http(`← ${method} ${originalUrl} ${statusCode}`, {
            requestId,
            duration: `${duration}ms`,
            statusCode,
          });
        },
        error: (error: Error) => {
          const duration = Date.now() - startTime;

          this.logger.error(
            `← ${method} ${originalUrl} ERROR`,
            error.stack,
            'HTTP',
          );
          this.logger.http(`Request failed`, {
            requestId,
            duration: `${duration}ms`,
            error: error.message,
          });
        },
      }),
    );
  }
}
