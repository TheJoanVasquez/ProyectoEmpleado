import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Action } from './entities/action.entity';
import { CreateActionDto } from './dto/create-action.dto';
import { LogsService } from '../logs/logs.service';
import { HistoriesService } from '../histories/histories.service';
import { ActionDocumentsService } from '../action-documents/action-documents.service';

@Injectable()
export class ActionsService {
  constructor(
    @InjectRepository(Action) private repo: Repository<Action>,
    private readonly histories: HistoriesService,
    private readonly logs: LogsService,
    private readonly actionDocs: ActionDocumentsService,
  ) {}

  async create(dto: CreateActionDto): Promise<Action> {
    const action = this.repo.create(dto);
    const saved = await this.repo.save(action);

    // Registrar en history
    await this.histories.createHistory('action', saved.action_id, 'CREATED', saved);

    // Registrar en logs
    await this.logs.createLog(dto.actor_user_id ?? saved.employee_id, 'ACTION_CREATE', saved);

    // Crear documento si se envía
    if (dto.doc_file_name) {
      await this.actionDocs.create({
        action_id: saved.action_id,
        file_name: dto.doc_file_name,
        uploaded_at: new Date().toISOString().substring(0, 10),
        uploaded_by: dto.actor_user_id ?? saved.employee_id,
        type: dto.doc_type ?? 'GENERAL',
      });
    }

    return saved;
  }
}
