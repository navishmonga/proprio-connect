import { Injectable, LoggerService as NestLoggerService } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as winston from 'winston';

@Injectable()
export class LoggerService implements NestLoggerService {
  private logger: winston.Logger;
  private context?: string;

  constructor(private configService: ConfigService) {
    const logLevel = this.configService.get<string>('logging.level') || 'debug';
    const nodeEnv = this.configService.get<string>('nodeEnv') || 'development';

    const formats = [
      winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
      winston.format.errors({ stack: true }),
    ];

    if (nodeEnv === 'development') {
      formats.push(
        winston.format.colorize(),
        winston.format.printf(({ timestamp, level, message, context, trace, ...meta }) => {
          const contextStr = context ? `[${context}]` : '';
          const metaStr = Object.keys(meta).length ? JSON.stringify(meta) : '';
          const traceStr = trace ? `\n${trace}` : '';
          return `${timestamp} ${level} ${contextStr} ${message} ${metaStr}${traceStr}`;
        }),
      );
    } else {
      formats.push(winston.format.json());
    }

    const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
    const transports: winston.transport[] = [new winston.transports.Console()];

    // File transport for non-serverless production
    if (nodeEnv === 'production' && !isServerless) {
      transports.push(
        new winston.transports.File({
          filename: 'logs/error.log',
          level: 'error',
          maxsize: 5242880, // 5MB
          maxFiles: 5,
        }),
        new winston.transports.File({
          filename: 'logs/combined.log',
          maxsize: 5242880, // 5MB
          maxFiles: 5,
        }),
      );
    }

    this.logger = winston.createLogger({
      level: logLevel,
      format: winston.format.combine(...formats),
      transports,
      ...(isServerless
        ? {}
        : {
            exceptionHandlers: [
              new winston.transports.File({ filename: 'logs/exceptions.log' }),
            ],
            rejectionHandlers: [
              new winston.transports.File({ filename: 'logs/rejections.log' }),
            ],
          }),
    });
  }

  setContext(context: string): LoggerService {
    this.context = context;
    return this;
  }

  log(message: string, context?: string): void {
    this.logger.info(message, { context: context || this.context });
  }

  error(message: string, trace?: string, context?: string): void {
    this.logger.error(message, { trace, context: context || this.context });
  }

  warn(message: string, context?: string): void {
    this.logger.warn(message, { context: context || this.context });
  }

  debug(message: string, context?: string): void {
    this.logger.debug(message, { context: context || this.context });
  }

  verbose(message: string, context?: string): void {
    this.logger.verbose(message, { context: context || this.context });
  }

  http(message: string, meta?: Record<string, unknown>): void {
    this.logger.http(message, { ...meta, context: this.context });
  }
}
