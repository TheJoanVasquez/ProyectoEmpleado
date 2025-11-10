import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ActionDocument } from './entities/action-document.entity';
import { CreateActionDocumentDto } from './dto/create-action-document.dto';

@Injectable()
export class ActionDocumentsService {
  constructor(
    @InjectRepository(ActionDocument)
    private repo: Repository<ActionDocument>,
  ) {}

  async create(dto: CreateActionDocumentDto) {
    const doc = this.repo.create(dto);
    return this.repo.save(doc);
  }
}
