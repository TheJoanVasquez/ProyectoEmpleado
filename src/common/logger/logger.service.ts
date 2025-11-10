// src/common/logger/logger.service.ts
import { Injectable, Inject } from '@nestjs/common';
import type { LoggerService } from '@nestjs/common';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';

/**
 * Logger base que implementa la interfaz de NestJS
 * y redirige todos los logs hacia Winston.
 * 
 * Este logger maneja logs de infraestructura (errores del framework, arranque, etc.)
 */
@Injectable()
export class AppLogger implements LoggerService {
  constructor(
    @Inject(WINSTON_MODULE_NEST_PROVIDER)
    private readonly logger: LoggerService,
  ) {}

  log(message: any, context?: string) {
    this.logger.log(message, context);
  }

  error(message: any, trace?: string, context?: string) {
    this.logger.error(message, trace, context);
  }

  warn(message: any, context?: string) {
    this.logger.warn(message, context);
  }

  debug?(message: any, context?: string) {
    this.logger.debug?.(message, context);
  }

  verbose?(message: any, context?: string) {
    this.logger.verbose?.(message, context);
  }
}
