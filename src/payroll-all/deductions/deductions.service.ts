import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Repository,
  LessThanOrEqual,
  MoreThanOrEqual,
  IsNull,
} from 'typeorm';
import { DeductionRule } from './entities/deduction-rule.entity';
import { ActiveDeduction } from './entities/active-deduction.entity';
import { CreateDeductionRuleDto } from './dto/create-deduction-rule.dto';
import { ActivateDeductionDto } from './dto/activate-deduction.dto';

type Periodicity = 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY';

@Injectable()
export class DeductionsService {
  constructor(
    @InjectRepository(DeductionRule)
    private readonly rulesRepo: Repository<DeductionRule>,
    @InjectRepository(ActiveDeduction)
    private readonly activeRepo: Repository<ActiveDeduction>,
  ) {}

  // ────────── CRUD mínimo (reglas / activas) ──────────
  async createRule(dto: CreateDeductionRuleDto) {
    const r = this.rulesRepo.create({
      ...dto,
      system: !!dto.system,
      cap: dto.cap ?? null,
      valid_to: dto.valid_to ?? null,
    });
    return this.rulesRepo.save(r);
  }

  async activate(dto: ActivateDeductionDto) {
    const a = this.activeRepo.create({
      ...dto,
      cap: dto.cap ?? null,
      end_date: dto.end_date ?? null,
      is_active: true,
    });
    return this.activeRepo.save(a);
  }

  listActive(org_id: string, employee_id?: string, on_date?: string) {
    const pivot = on_date ?? new Date().toISOString().slice(0, 10);
    return this.activeRepo.find({
      where: [
        {
          org_id,
          ...(employee_id ? { employee_id } : {}),
          is_active: true,
          start_date: LessThanOrEqual(pivot),
          end_date: IsNull(),
        },
        {
          org_id,
          ...(employee_id ? { employee_id } : {}),
          is_active: true,
          start_date: LessThanOrEqual(pivot),
          end_date: MoreThanOrEqual(pivot),
        },
      ],
      order: { start_date: 'ASC' },
    });
  }

  // ────────── Helpers de fechas / días ──────────
  private daysBetweenInclusive(a: string, b: string) {
    const d1 = new Date(a + 'T00:00:00');
    const d2 = new Date(b + 'T00:00:00');
    return Math.floor((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  }

  private overlapDays(
    aStart: string,
    aEnd: string,
    bStart: string,
    bEnd: string,
  ) {
    const start = new Date(
      Math.max(
        new Date(aStart + 'T00:00:00').getTime(),
        new Date(bStart + 'T00:00:00').getTime(),
      ),
    );
    const end = new Date(
      Math.min(
        new Date(aEnd + 'T00:00:00').getTime(),
        new Date(bEnd + 'T00:00:00').getTime(),
      ),
    );
    if (end < start) return 0;
    return Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  }

  private periodDaysByPeriodicity(periodicity: Periodicity) {
    if (periodicity === 'WEEKLY') return 7;
    if (periodicity === 'BIWEEKLY') return 15;
    return 30; // MONTHLY
  }

  // ────────── Motor Costa Rica + activas ──────────
  /**
   * computeAll: Aplica deducciones legales CR + activas vigentes del empleado.
   */
  async computeAll(org_id: string, employee_id: string, input: any) {
    const legal = this.calcCostaRica(input);

    const active = await this.listActive(
      org_id,
      employee_id,
      input.period_end ?? input.period_start,
    );

    const extras = active.map((a) =>
      a.amount_type === 'FIXED'
        ? Number(a.amount_value)
        : (Number(legal.gross) * Number(a.amount_value)) / 100,
    );

    // Aplica topes por asignación si existen
    const extrasWithCap = extras.map((val, i) => {
      const cap = active[i].cap;
      return typeof cap === 'number' && cap >= 0 ? Math.min(val, cap) : val;
    });

    const totalExtras = extrasWithCap.reduce((s, n) => s + n, 0);
    const total = legal.total_deductions_crc + totalExtras;

    return {
      gross: Math.round(legal.gross),
      overtime_crc: Math.round(legal.overtime_crc),
      bonuses_crc: Math.round(legal.bonuses_crc),
      total_deductions_crc: Math.round(total),
      net_pay_crc: Math.round(legal.gross - total),

      // Bloque con métricas del período (para PDF)
      period: {
        start: input.period_start ?? null,
        end: input.period_end ?? null,
        periodicity: input.periodicity ?? 'BIWEEKLY',
        days_period: legal.details.period_days,
        days_worked: legal.details.days_worked,
        incap_days: legal.details.incap_days,
        // NUEVO: días de vacaciones/permiso sin salario
        unpaid_leave_days: legal.details.unpaid_leave_days,
      },

      breakdown: {
        ccss_worker_crc: Math.round(legal.details.ccss_worker_crc),
        banco_popular_crc: Math.round(legal.details.banco_popular_crc),
        renta_crc: Math.round(legal.details.renta_crc),

        // Monto pagado por empresa en incapacidades (ingreso)
        incap_company_paid_crc: Math.round(
          legal.details.incap_company_paid_crc || 0,
        ),

        // Nota informativa (si hubo percent_ccss en las incapacidades)
        incap_ccss_note: legal.details.incap_ccss_note,

        // NUEVO: referencia de cuánto se dejó de pagar por días sin salario
        unpaid_leave_crc: Math.round(legal.details.unpaid_leave_crc || 0),

        // Deducciones activas (tu lógica intacta)
        extras: extrasWithCap.map((v, i) => ({
          id: active[i].id,
          rule_id: active[i].rule_id,
          type: active[i].amount_type,
          value: Number(active[i].amount_value),
          applied: Math.round(v),
        })),
      },
    };
  }

  // ────────── Reglas CR 2025 ──────────
  private factor(periodicity: Periodicity): number {
    switch (periodicity) {
      case 'WEEKLY':
        return 7 / 30;
      case 'MONTHLY':
        return 1;
      default:
        return 15 / 30; // BIWEEKLY
    }
  }

  private rentaMensual2025(monto: number): number {
    // Tramos mensuales 2025 (aprox): 0–922k 0%; hasta 1,352k 10%; hasta 2,373k 15%;
    // hasta 4,745k 20%; excedente 25%.
    const t1 = 922000;
    const t2 = 1352000;
    const t3 = 2373000;
    const t4 = 4745000;
    let imp = 0;
    const ex1 = Math.max(0, Math.min(monto, t2) - t1);
    const ex2 = Math.max(0, Math.min(monto, t3) - t2);
    const ex3 = Math.max(0, Math.min(monto, t4) - t3);
    const ex4 = Math.max(0, monto - t4);
    imp += ex1 * 0.10 + ex2 * 0.15 + ex3 * 0.20 + ex4 * 0.25;
    return Math.max(0, imp);
  }

  private rentaCreditosMensuales2025(children = 0, spouse = false): number {
    const porHijo = 1720; // crédito mensual por hijo
    const conyuge = 2600; // crédito mensual por cónyuge
    return (children > 0 ? children * porHijo : 0) + (spouse ? conyuge : 0);
  }

  /**
   * Ajusta base del período por incapacidades y vacaciones sin pago (si se proveen period_* e incapacities/unpaid_leaves).
   * Mantiene equivalencia con tu lógica original cuando no se envían esos campos.
   */
  private calcCostaRica(input: any) {
    const periodicity: Periodicity = input.periodicity ?? 'BIWEEKLY';
    const f = this.factor(periodicity);

    const periodStart: string | undefined = input.period_start;
    const periodEnd: string | undefined = input.period_end;
    const periodDaysNominal = this.periodDaysByPeriodicity(periodicity);

    const baseMonthly = Number(input.base_monthly_crc || 0);
    const dailyBase = baseMonthly / 30;

    // Base por período tal como tu lógica: baseMonthly * f
    // (equivalente a dailyBase * periodDaysNominal)
    const fullBase = dailyBase * periodDaysNominal;

    // ── INCAPACIDADES (opcionales)
    let incapDaysTotal = 0;
    let incapCompanyPaidDaysEquiv = 0; // días equivalentes pagados por empresa
    let incapCcssPercentAcum = 0;

    const hasPeriod = !!(periodStart && periodEnd);
    const incapacities: Array<{
      start_date: string;
      end_date: string;
      percent_company: number;
      percent_ccss?: number;
    }> = Array.isArray(input.incapacities) ? input.incapacities : [];

    if (hasPeriod && incapacities.length > 0) {
      for (const inc of incapacities) {
        const days = this.overlapDays(
          inc.start_date,
          inc.end_date,
          periodStart!,
          periodEnd!,
        );
        if (days <= 0) continue;

        incapDaysTotal += days;
        const pc = Math.max(0, Math.min(100, Number(inc.percent_company || 0)));
        incapCompanyPaidDaysEquiv += days * (pc / 100);

        const pcc = Number(inc.percent_ccss || 0);
        if (pcc > 0) {
          incapCcssPercentAcum += pcc * days;
        }
      }
    }

    // Porción NO pagada por empresa en incapacidad
    const incapUnpaidPortionCRC = hasPeriod
      ? dailyBase * Math.max(0, incapDaysTotal - incapCompanyPaidDaysEquiv)
      : 0;

    // ── VACACIONES / PERMISOS SIN GOCE DE SALARIO (unpaid_leaves)
    let unpaidLeaveDaysTotal = 0;

    const unpaidLeaves: Array<{
      start_date: string;
      end_date: string;
    }> = Array.isArray(input.unpaid_leaves) ? input.unpaid_leaves : [];

    if (hasPeriod && unpaidLeaves.length > 0) {
      for (const leave of unpaidLeaves) {
        const days = this.overlapDays(
          leave.start_date,
          leave.end_date,
          periodStart!,
          periodEnd!,
        );
        if (days <= 0) continue;
        unpaidLeaveDaysTotal += days;
      }
    }

    const unpaidLeaveCRC = hasPeriod
      ? dailyBase * unpaidLeaveDaysTotal
      : 0;

    // Base del período ajustada
    const basePer = fullBase - incapUnpaidPortionCRC - unpaidLeaveCRC;

    // Horas extra y bonos (mantienes tu lógica de sumarlos aparte)
    const hourly = Number(input.hourly_rate) || baseMonthly / 30 / 8;
    const otHours = Number(input.overtime_hours || 0);
    const overtime = otHours * hourly * 1.5;

    const bonuses = Number(input.bonuses || 0);

    const gross = basePer + overtime + bonuses;

    // CCSS obrero 2025: SEM 5.50% + IVM 4.17% = 9.67%
    const ccssWorker = gross * 0.0967;

    // Banco Popular 1% trabajador
    const bancoPopular = gross * 0.01;

    // ISR mensual y prorrateo al período (tu lógica original)
    const rentaBaseMensual =
      baseMonthly + (overtime + bonuses) / f;
    const rentaMensualBruta = this.rentaMensual2025(rentaBaseMensual);
    const rentaCred = this.rentaCreditosMensuales2025(
      Number(input.dependents_children || 0),
      !!input.spouse_credit,
    );
    const rentaMensual = Math.max(0, rentaMensualBruta - rentaCred);
    const rentaPeriodo = rentaMensual * f;

    const totalDeductions = ccssWorker + bancoPopular + rentaPeriodo;

    // Métricas para PDF
    const daysWorked = hasPeriod
      ? Math.max(0, periodDaysNominal - incapDaysTotal - unpaidLeaveDaysTotal)
      : periodDaysNominal;

    const incapCompanyPaidCRC = hasPeriod
      ? dailyBase * incapCompanyPaidDaysEquiv
      : 0;

    const incapCcssNote =
      hasPeriod && incapDaysTotal > 0 && incapCcssPercentAcum > 0
        ? `Incapacidades reportadas con % CCSS (promedio aprox): ${(
            incapCcssPercentAcum / (incapDaysTotal || 1)
          ).toFixed(1)}%`
        : undefined;

    return {
      gross,
      overtime_crc: overtime,
      bonuses_crc: bonuses,
      total_deductions_crc: totalDeductions,
      details: {
        ccss_worker_crc: ccssWorker,
        banco_popular_crc: bancoPopular,
        renta_crc: rentaPeriodo,
        factor: f,

        // Detalles para el recibo
        period_days: periodDaysNominal,
        days_worked: daysWorked,
        incap_days: hasPeriod ? incapDaysTotal : 0,
        incap_company_paid_crc: incapCompanyPaidCRC,
        daily_base_crc: dailyBase,
        incap_ccss_note: incapCcssNote,

        // NUEVO: métricas de vacaciones / permisos sin salario
        unpaid_leave_days: hasPeriod ? unpaidLeaveDaysTotal : 0,
        unpaid_leave_crc: unpaidLeaveCRC,
      },
    };
  }
}
