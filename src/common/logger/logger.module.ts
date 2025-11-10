// src/common/logger/logger.module.ts
import { Global, Module } from '@nestjs/common';
import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';
import { AppLogger } from './logger.service';
import { AppLoggerService } from './app-logger.service';
import { LogsModule } from '../../logs/logs.module';
import { HistoriesModule } from '../../histories/histories.module';

@Global()
@Module({
  imports: [
    // Configuración de Winston (consola + archivo)
    WinstonModule.forRoot({
      transports: [
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.colorize(),
            winston.format.printf(({ level, message, timestamp }) => {
              return `[${timestamp}] [${level}] ${message}`;
            }),
          ),
        }),
        new winston.transports.File({
          filename: 'logs/app.log',
          format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.json(),
          ),
        }),
      ],
    }),
    LogsModule,
    HistoriesModule,
  ],
  providers: [AppLogger, AppLoggerService],
  exports: [
    AppLogger,
    AppLoggerService,
    WinstonModule, // ✅ ¡Exporta Winston también!
  ],
})
export class LoggerModule {}
