import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RecordDocument } from './entities/record-document.entity';
import { CreateRecordDocumentDto } from './dto/create-record-documet.dto'


@Injectable()
export class RecordDocumentsService {
  constructor(
    @InjectRepository(RecordDocument)
    private repo: Repository<RecordDocument>,
  ) {}

  async create(dto: CreateRecordDocumentDto) {
    const doc = this.repo.create(dto);
    return this.repo.save(doc);
  }
}

