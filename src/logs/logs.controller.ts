import { Controller, Get, Query, Res } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Log, LogStatus } from './entities/log.entity';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
} from '@nestjs/swagger';
import { LogsService } from './logs.service';
import type { Response } from 'express';

@ApiTags('Bitácora del sistema (Logs)')
@Controller('logs')
export class LogsController {
  constructor(
    @InjectRepository(Log)
    private readonly repo: Repository<Log>,
    private readonly logs: LogsService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Listar todos los registros de bitácora' })
  @ApiResponse({ status: 200, description: 'Lista de logs ordenada por fecha de creación' })
  async findAll() {
    return this.repo.find({ order: { created_at: 'DESC' } });
  }

  @Get('search')
  @ApiOperation({ summary: 'Buscar logs con filtros (auditoría)' })
  @ApiQuery({ name: 'org_id', required: false })
  @ApiQuery({ name: 'user_id', required: false })
  @ApiQuery({ name: 'action', required: false })
  @ApiQuery({ name: 'resource', required: false })
  @ApiQuery({ name: 'resource_id', required: false })
  @ApiQuery({ name: 'status', required: false, enum: LogStatus })
  @ApiQuery({ name: 'from', required: false, description: 'ISO date' })
  @ApiQuery({ name: 'to', required: false, description: 'ISO date' })
  @ApiQuery({ name: 'q', required: false, description: 'Texto en note/context' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'order', required: false, description: 'ASC|DESC' })
  async search(
    @Query('org_id') org_id?: string,
    @Query('user_id') user_id?: string,
    @Query('action') action?: string,
    @Query('resource') resource?: string,
    @Query('resource_id') resource_id?: string,
    @Query('status') status?: LogStatus | string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('q') q?: string,
    @Query('page') page?: string,     // <- dejar string; se normaliza en el servicio
    @Query('limit') limit?: string,   // <- dejar string; se normaliza en el servicio
    @Query('order') order?: 'ASC' | 'DESC' | string,
  ) {
    return this.logs.findFiltered({
      org_id, user_id, action, resource, resource_id, status, from, to, q, page, limit, order,
    });
  }

  @Get('export')
  @ApiOperation({ summary: 'Exportar logs filtrados (CSV)' })
  async export(
    @Query('org_id') org_id?: string,
    @Query('user_id') user_id?: string,
    @Query('action') action?: string,
    @Query('resource') resource?: string,
    @Query('resource_id') resource_id?: string,
    @Query('status') status?: LogStatus | string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('q') q?: string,
    @Res() res?: Response,
  ): Promise<void> {
    const { filename, content } = await this.logs.exportCsv({
      org_id, user_id, action, resource, resource_id, status, from, to, q,
    });

    if (!res) return;
    res.type('text/csv; charset=utf-8').attachment(filename).send(content);
  }
}
