import { Controller, Get } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { History } from './entities/history.entity';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';

@ApiTags('Historial de cambios (Histories)')
@Controller('histories')
export class HistoriesController {
  constructor(
    @InjectRepository(History)
    private readonly repo: Repository<History>,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Listar historial de cambios' })
  @ApiResponse({
    status: 200,
    description: 'Lista de entradas del historial ordenadas por fecha de creación',
  })
  async findAll() {
    return this.repo.find({ order: { created_at: 'DESC' } });
  }
}
