import { Injectable } from '@nestjs/common';
import { LogsService } from '../../logs/logs.service';
import { HistoriesService } from '../../histories/histories.service';
import { QueryRunner } from 'typeorm';
import { AppLogger } from './logger.service';

/**
 * Logger de negocio que integra Winston con los módulos de Logs y Histories.
 * 
 * Se puede usar en servicios como EmployeesService para registrar
 * acciones y cambios dentro de una transacción.
 */
@Injectable()
export class AppLoggerService {
  constructor(
    private readonly logs: LogsService,
    private readonly histories: HistoriesService,
    private readonly consoleLogger: AppLogger,
  ) {}

  /**
   * Registra una acción en Logs + Histories.
   * 
   * @param org_id ID de la organización (para log)
   * @param subject_type Entidad afectada (ej: 'employee')
   * @param subject_id ID del registro afectado
   * @param action Acción realizada (ej: 'EMPLOYEE_CREATE')
   * @param details Datos adicionales (DTO o payload)
   * @param queryRunner Transacción activa (opcional)
   */
  async logAction(
    org_id: string,
    subject_type: string,
    subject_id: string,
    action: string,
    details?: any,
    queryRunner?: QueryRunner,
  ) {
    try {
      await this.logs.createLog(org_id, action, details, queryRunner);
      await this.histories.createHistory(subject_type, subject_id, action, details, queryRunner);
      this.consoleLogger.log(
        `[DB_LOG] Acción registrada: ${action} (${subject_type}:${subject_id})`,
        'AppLoggerService',
      );
    } catch (err) {
      this.consoleLogger.warn(
        `[DB_LOG_ERROR] No se pudo registrar en Logs/Histories: ${err.message}`,
        'AppLoggerService',
      );
    }
  }
}
