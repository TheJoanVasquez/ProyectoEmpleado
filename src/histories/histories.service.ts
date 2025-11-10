import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryRunner } from 'typeorm';
import { History } from './entities/history.entity';

@Injectable()
export class HistoriesService {
  constructor(
    @InjectRepository(History)
    private readonly repo: Repository<History>,
  ) {}

  /**
   * Crea un historial de cambios.
   * Si se proporciona un queryRunner, se guarda dentro de una transacción.
   * Si no, se guarda de forma normal.
   */
  async createHistory(
    subject_type: string,
    subject_id: string,
    change_type: string,
    details?: any,
    queryRunner?: QueryRunner,
  ) {
    const history = this.repo.create({
      subject_type,
      subject_id,
      change_type,
      details:
        typeof details === 'undefined' || details === null
          ? undefined
          : JSON.stringify(details),
    } as Partial<History>);

    if (queryRunner) {
      return await queryRunner.manager.save(History, history);
    }
    return await this.repo.save(history);
  }

  /**
   * Wrapper para compatibilidad con llamadas existentes:
   * create('tabla', 'id', 'ACTION', org_id, { ... }, queryRunner?)
   * - Mantiene la lógica original usando createHistory
   * - Inyecta org_id dentro de details para no perderlo
   */
  async create(
    subject_type: string,
    subject_id: string,
    change_type: string,
    org_id?: string,
    details?: any,
    queryRunner?: QueryRunner,
  ) {
    const mergedDetails =
      typeof org_id === 'string' && org_id.length
        ? { org_id, ...(details ?? {}) }
        : details;

    return this.createHistory(
      subject_type,
      subject_id,
      change_type,
      mergedDetails,
      queryRunner,
    );
  }
}
