import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryRunner } from 'typeorm';
import { Log, LogStatus } from './entities/log.entity';

@Injectable()
export class LogsService {
  constructor(
    @InjectRepository(Log)
    private readonly repo: Repository<Log>,
  ) {}

  // ───────── Helpers ─────────
  private diffChanged(oldObj: any, newObj: any): { oldSubset: any; newSubset: any } {
    const oldSubset: Record<string, any> = {};
    const newSubset: Record<string, any> = {};
    if (!oldObj || !newObj || typeof oldObj !== 'object' || typeof newObj !== 'object') {
      return { oldSubset, newSubset };
    }
    const keys = new Set<string>([...Object.keys(oldObj), ...Object.keys(newObj)]);
    const isObj = (v: any) => v !== null && typeof v === 'object';

    for (const k of keys) {
      const ov = oldObj[k];
      const nv = newObj[k];
      const same = isObj(ov) || isObj(nv) ? JSON.stringify(ov) === JSON.stringify(nv) : ov === nv;
      if (!same) { oldSubset[k] = ov; newSubset[k] = nv; }
    }
    return { oldSubset, newSubset };
  }

  /** Normaliza cualquier variante a valores válidos del enum (SUCCESS | FAILURE). */
  private normalizeStatus(input: any): LogStatus | undefined {
    if (input == null || typeof input === 'undefined') return undefined;

    // booleans / numbers
    if (typeof input === 'boolean') return input ? LogStatus.SUCCESS : LogStatus.FAILURE;
    if (typeof input === 'number') return input > 0 ? LogStatus.SUCCESS : LogStatus.FAILURE;

    // strings
    const s = String(input).trim().toUpperCase();

    // mapeos directos usuales
    if (['SUCCESS', 'OK', 'CREATED', 'DONE'].includes(s)) return LogStatus.SUCCESS;
    if (['FAILURE', 'ERROR', 'FAILED'].includes(s)) return LogStatus.FAILURE;

    // variantes en español comunes
    if (['ACTIVO', 'EXITOSO', 'EXITO', 'ACEPTADO', 'CORRECTO'].includes(s)) return LogStatus.SUCCESS;
    if (['INACTIVO', 'FALLO', 'FALLÓ', 'ERRORR', 'RECHAZADO', 'INVALIDO', 'INVÁLIDO'].includes(s))
      return LogStatus.FAILURE;

    // si ya viene como SUCCESS/FAILURE (tipo correcto)
    if (s === LogStatus.SUCCESS || s === LogStatus.FAILURE) return s as LogStatus;

    // por defecto no se setea (evita romper el enum)
    return undefined;
  }

  // ───────── Crear log ─────────
  async createLog(
    actor_user_id: string,
    action: string,
    context?: any,
    queryRunner?: QueryRunner,
  ) {
    let ctx: any = context;
    if (typeof ctx === 'string') {
      try { ctx = JSON.parse(ctx); } catch { /* keep raw */ }
    }

    const extractedOrgId =
      ctx?.org_id ?? ctx?.employee?.org_id ?? ctx?.employee_org_id ?? null;

    let oldSnapshot = (ctx && (ctx.old ?? ctx.before ?? ctx.previous)) ?? null;
    let newSnapshot = (ctx && (ctx.new ?? ctx.after ?? ctx.current)) ?? null;

    const act = (action || '').toLowerCase();
    if (!oldSnapshot && !newSnapshot && ctx && typeof ctx === 'object' && /(create|insert|add)/.test(act)) newSnapshot = ctx;
    if (!oldSnapshot && !newSnapshot && ctx && typeof ctx === 'object' && /(delete|remove)/.test(act)) oldSnapshot = ctx;
    if (!oldSnapshot && !newSnapshot && ctx && typeof ctx === 'object' && /(update|edit|modify|patch)/.test(act)) newSnapshot = ctx;

    if (oldSnapshot && newSnapshot && /(update|edit|modify|patch)/.test(act)) {
      const { oldSubset, newSubset } = this.diffChanged(oldSnapshot, newSnapshot);
      oldSnapshot = Object.keys(oldSubset).length ? oldSubset : null;
      newSnapshot = Object.keys(newSubset).length ? newSubset : null;
    }

    // Normalizar status para que sea compatible con el enum de BD
    const normalizedStatus = this.normalizeStatus(ctx?.status);

    const log = this.repo.create({
      actor_user_id: actor_user_id ?? 'unknown',
      action,
      org_id: extractedOrgId,
      resource: ctx?.resource ?? null,
      resource_id: ctx?.resource_id ?? null,
      status: normalizedStatus ?? null,
      request_id: ctx?.request_id ?? ctx?.requestId ?? null,
      ip_address: ctx?.ip_address ?? ctx?.ip ?? null,
      user_agent: ctx?.user_agent ?? ctx?.ua ?? null,
      module: ctx?.module ?? null,
      context:
        typeof context === 'undefined' || context === null
          ? undefined
          : typeof context === 'string'
            ? context
            : JSON.stringify(context),
      old_values: oldSnapshot ?? null,
      new_values: newSnapshot ?? null,
      note: ctx?.note ?? null,
    } as Partial<Log>);

    if (queryRunner) return await queryRunner.manager.save(Log, log);
    return await this.repo.save(log);
  }

  // ───────── Búsqueda filtrada ─────────
  async findFiltered(params: {
    org_id?: string;
    user_id?: string;
    action?: string;
    resource?: string;
    resource_id?: string;
    status?: LogStatus | string;
    from?: string;
    to?: string;
    q?: string;
    page?: number | string;
    limit?: number | string;
    order?: 'ASC' | 'DESC' | string;
  }) {
    let {
      org_id, user_id, action, resource, resource_id, status,
      from, to, q, page = 1, limit = 20, order = 'DESC',
    } = params;

    // Normalizar status (acepta variantes)
    const normalized = this.normalizeStatus(status);
    status = normalized ?? undefined;

    // Validar fechas
    let fromDate: Date | undefined;
    let toDate: Date | undefined;
    if (from) {
      fromDate = new Date(from);
      if (isNaN(fromDate.getTime())) throw new BadRequestException('Parámetro "from" inválido');
    }
    if (to) {
      toDate = new Date(to);
      if (isNaN(toDate.getTime())) throw new BadRequestException('Parámetro "to" inválido');
    }

    // Coerción segura page/limit
    const pRaw = Number(page);
    const lRaw = Number(limit);
    const p = Number.isFinite(pRaw) && pRaw > 0 ? pRaw : 1;
    const l = Number.isFinite(lRaw) && lRaw > 0 ? lRaw : 20;

    // Orden seguro
    const ord = (typeof order === 'string' && order.toUpperCase() === 'ASC') ? 'ASC' : 'DESC';

    const qb = this.repo.createQueryBuilder('l');

    if (org_id) qb.andWhere('l.org_id = :org_id', { org_id });
    if (user_id) qb.andWhere('l.actor_user_id = :user_id', { user_id });
    if (action) qb.andWhere('LOWER(l.action) = LOWER(:action)', { action });
    if (resource) qb.andWhere('l.resource = :resource', { resource });
    if (resource_id) qb.andWhere('l.resource_id = :resource_id', { resource_id });
    if (status) qb.andWhere('l.status::text = :status', { status });

    if (fromDate) qb.andWhere('l.created_at >= :from', { from: fromDate });
    if (toDate) qb.andWhere('l.created_at <= :to', { to: toDate });

    if (q) qb.andWhere('(l.note ILIKE :q OR l.context ILIKE :q)', { q: `%${q}%` });

    qb.orderBy('l.created_at', ord).skip((p - 1) * l).take(l);

    const [items, total] = await qb.getManyAndCount();
    return { total, page: p, limit: l, items };
  }

  // └─ Export CSV (reusa findFiltered) ─
  async exportCsv(params: {
    org_id?: string;
    user_id?: string;
    action?: string;
    resource?: string;
    resource_id?: string;
    status?: LogStatus | string;
    from?: string;
    to?: string;
    q?: string;
  }): Promise<{ filename: string; content: string }> {
    const { items } = await this.findFiltered({ ...params, page: 1, limit: 5000, order: 'DESC' });

    const header = [
      'created_at','org_id','actor_user_id','action','resource','resource_id','status',
      'note','request_id','ip_address','user_agent','module','log_id'
    ];

    const rows = items.map(l => ([
      l.created_at?.toISOString() ?? '',
      l.org_id ?? '',
      l.actor_user_id ?? '',
      l.action ?? '',
      l.resource ?? '',
      l.resource_id ?? '',
      l.status ?? '',
      (l.note ?? '').replace(/\r?\n/g, ' ').replace(/;/g, ','),
      l.request_id ?? '',
      l.ip_address ?? '',
      l.user_agent ?? '',
      l.module ?? '',
      l.log_id,
    ].join(';')));

    const content = [header.join(';'), ...rows].join('\n');
    const filename = `audit-logs_${new Date().toISOString().slice(0,10)}.csv`;
    return { filename, content };
  }
}
