import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EmployeeRecord } from './entities/employee-record.entity';
import { CreateEmployeeRecordDto } from './dto/create-employee-record.dto';
import { HistoriesService } from '../histories/histories.service';
import { LogsService } from '../logs/logs.service';
import { RecordDocumentsService } from '../record-documents/record-documents.service';

@Injectable()
export class EmployeeRecordsService {
  constructor(
    @InjectRepository(EmployeeRecord) private repo: Repository<EmployeeRecord>,
    private readonly histories: HistoriesService,
    private readonly logs: LogsService,
    private readonly recordDocs: RecordDocumentsService,
  ) {}

  async create(dto: CreateEmployeeRecordDto): Promise<EmployeeRecord> {
    const rec = this.repo.create(dto);
    const saved = await this.repo.save(rec);

    await this.histories.createHistory('record', saved.record_id, 'CREATED', {
      employee_id: saved.employee_id,
      status: saved.status,
    });

    await this.logs.createLog(dto.uploaded_by ?? saved.employee_id, 'RECORD_CREATE', saved);

    if (dto.doc_file_name) {
      await this.recordDocs.create({
        record_id: saved.record_id,
        type: dto.doc_type ?? 'GENERAL',
        file_name: dto.doc_file_name,
        version: 1,
        uploaded_at: new Date().toISOString().substring(0, 10),
        uploaded_by: dto.uploaded_by ?? saved.employee_id,
      });
    }

    return saved;
  }
}
