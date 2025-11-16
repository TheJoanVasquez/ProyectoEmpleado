import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { PayrollRun } from './entities/payroll-run.entity';
import { PayrollLine } from './entities/payroll-line.entity';
import { CreatePayrollRunDto } from './dto/create-payroll-run.dto';
import { CalcRequestDto } from './dto/calc-request.dto';
import { LogsService } from '../../logs/logs.service';
import { HistoriesService } from '../../histories/histories.service';
import { EmployeesService } from '../../employees/employees.service';
import { DeductionsService } from '../deductions/deductions.service';

type Periodicity = 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY';

@Injectable()
export class PayrollService {
  constructor(
    @InjectRepository(PayrollRun) private readonly runRepo: Repository<PayrollRun>,
    @InjectRepository(PayrollLine) private readonly lineRepo: Repository<PayrollLine>,
    private readonly logs: LogsService,
    private readonly histories: HistoriesService,
    private readonly employees: EmployeesService,
    private readonly deductions: DeductionsService,
  ) {}

  async createRun(dto: CreatePayrollRunDto) {
    if (dto.start_date > dto.end_date) throw new BadRequestException('start_date > end_date');

    // TODO: verificación real de solapamiento con QueryBuilder si así lo decides
    const existsOverlap = await this.runRepo.exist({
      where: {
        org_id: dto.org_id,
        payroll_type_id: dto.payroll_type_id,
      } as any,
    });
    // existsOverlap disponible para tu futura lógica

    const run = this.runRepo.create({ ...dto, status: 'OPEN' });
    const saved = await this.runRepo.save(run);
    await this.logs.createLog('system', 'PAYROLL_RUN_CREATED', {
      run_id: saved.id,
      org_id: dto.org_id,
    });
    await this.histories.create('payroll_runs', saved.id, 'CREATE', dto.org_id, {
      after: saved,
    });
    return saved;
  }

  async closeRun(org_id: string, run_id: string) {
    const run = await this.runRepo.findOne({ where: { id: run_id, org_id } });
    if (!run) throw new NotFoundException('Run not found');
    if (run.status === 'CLOSED') return run;

    run.status = 'CLOSED';
    const saved = await this.runRepo.save(run);
    await this.logs.createLog('system', 'PAYROLL_RUN_CLOSED', { run_id });
    await this.histories.create('payroll_runs', run_id, 'UPDATE', org_id, {
      after: saved,
    });
    return saved;
  }

  async assertRunOpen(org_id: string, run_id: string) {
    const run = await this.runRepo.findOne({ where: { id: run_id, org_id } });
    if (!run) throw new NotFoundException('Run not found');
    if (run.status !== 'OPEN') throw new ForbiddenException('Run is closed');
    return run;
  }

  /**
   * Cálculo automático para TODO el RUN (stub original).
   * Se mantiene tal cual para no romper tu flujo actual.
   */
  async calculate(dto: CalcRequestDto) {
    const run = await this.assertRunOpen(dto.org_id, dto.payroll_run_id);

    // Tomar empleado real activo si existe
    let employeeId = '00000000-0000-0000-0000-000000000001';
    let baseSalaryNumber = 500000;

    try {
      const [firstEmp] = await this.employees.findAllByOrg(dto.org_id, false);
      if (firstEmp) {
        employeeId = firstEmp.employee_id;
        const s =
          typeof firstEmp.salary === 'number'
            ? firstEmp.salary
            : Number(firstEmp.salary || 0);
        baseSalaryNumber = s > 0 ? s : baseSalaryNumber;
      }
    } catch {
      
    }

    // Limpia líneas previas del run si corresponde
    await this.lineRepo.delete({ org_id: dto.org_id, payroll_run_id: run.id });

    // Payload (sin deducciones legales) — se mantiene para compatibilidad
    const payload: DeepPartial<PayrollLine> = {
      org_id: dto.org_id,
      payroll_run_id: run.id,
      employee_id: employeeId,
      base_salary: baseSalaryNumber.toFixed(2),
      overtime: '25000.00',
      bonuses: '15000.00',
      deductions: '50000.00',
      net_pay: (baseSalaryNumber + 25000 + 15000 - 50000).toFixed(2),
      days_worked: '10',
      overtime_hours: '4',
    };

    const demoLine = this.lineRepo.create(payload);
    const saved = await this.lineRepo.save([demoLine]);
    await this.logs.createLog('system', 'PAYROLL_CALCULATED', {
      run_id: run.id,
      lines: saved.length,
    });
    await this.histories.create('payroll_runs', run.id, 'UPDATE', dto.org_id, {
      calc: 'done',
    });
    return saved;
  }

  // Calcular nómina de un solo empleado en el RUN
  // Integrado con DeductionsService (ISR, CCSS, BP y extras activos)
  async calculateEmployee(
    org_id: string,
    payroll_run_id: string,
    employee_id: string,
    extra?: any, // datos adicionales que vienen desde calculate-one
  ) {
    const run = await this.assertRunOpen(org_id, payroll_run_id);

    const emp = await this.employees.findById(employee_id, org_id, false);
    if (!emp) throw new NotFoundException('Empleado no encontrado');

    const baseMonthly =
      typeof emp.salary === 'number' ? emp.salary : Number(emp.salary || 0);
    if (!(baseMonthly > 0))
      throw new BadRequestException('El empleado no tiene salario definido');

    // Determinar periodicidad simple por duración del run
    const start = new Date(run.start_date);
    const end = new Date(run.end_date);
    const diffDays = Math.max(
      1,
      Math.round((+end - +start) / (1000 * 60 * 60 * 24)) + 1,
    );
    let periodicity: Periodicity = 'BIWEEKLY';
    if (diffDays <= 7) periodicity = 'WEEKLY';
    else if (diffDays >= 28) periodicity = 'MONTHLY';

    // Usa valores por defecto si no tienes aún horas extra/bonos reales en BD,
    // pero permite override con lo que venga en `extra` (incluyendo incapacidades y unpaid_leaves)
    const input = {
      org_id,
      employee_id,
      periodicity: extra?.periodicity ?? periodicity,
      period_start: extra?.period_start ?? run.start_date,
      period_end: extra?.period_end ?? run.end_date,
      base_monthly_crc: extra?.base_monthly_crc ?? baseMonthly,
      hourly_rate: extra?.hourly_rate ?? null,
      overtime_hours: extra?.overtime_hours ?? 5,
      bonuses: extra?.bonuses ?? 15000,
      dependents_children: extra?.dependents_children ?? 0,
      spouse_credit: extra?.spouse_credit ?? false,

      // Aquí se inyectan incapacidades y días sin goce
      incapacities: extra?.incapacities ?? [],
      unpaid_leaves: extra?.unpaid_leaves ?? [],
    };

    // Cálculo legal CR + deducciones activas
    const result = await this.deductions.computeAll(org_id, employee_id, input);
    // Descomponer para llenar la línea
    const gross = Number(result.gross || 0);
    const overtimeCrc = Number(result.overtime_crc || 0);
    const bonusesCrc = Number(result.bonuses_crc || 0);
    const totalDeductions = Number(result.total_deductions_crc || 0);
    const net = Number(
      result.net_pay_crc || Math.max(0, gross - totalDeductions),
    );

    // El salario base prorrateado del periodo = gross - extras
    const basePer = Math.max(0, gross - overtimeCrc - bonusesCrc);

    // Limpia línea previa del mismo empleado en ese RUN
    await this.lineRepo.delete({ org_id, payroll_run_id, employee_id });

    const payload: DeepPartial<PayrollLine> = {
      org_id,
      payroll_run_id,
      employee_id,
      base_salary: basePer.toFixed(2),
      overtime: overtimeCrc.toFixed(2),
      bonuses: bonusesCrc.toFixed(2),
      deductions: totalDeductions.toFixed(2),
      net_pay: net.toFixed(2),

      // cantidades de apoyo
      days_worked: String(
        result?.period?.days_worked ??
          (periodicity === 'WEEKLY' ? 7 : periodicity === 'MONTHLY' ? 30 : 15),
      ),
      overtime_hours: String(input.overtime_hours ?? 0),

      // Guardamos todo el resultado para que el PDF pueda leer incapacidad, días sin goce, impuestos, etc.
      ...( { breakdown: result } as any ),

      // Detalles amigables para PDF si tu entidad los tiene (opcional).
      ...(result?.period?.incap_days > 0 &&
      result?.breakdown?.incap_company_paid_crc > 0
        ? {
            earnings_detail: [
              {
                concept: 'Días Incapacitados',
                amount: Number(result.breakdown.incap_company_paid_crc),
                qty: String(result.period.incap_days),
              },
            ],
          }
        : {}),
      ...(result?.breakdown
        ? {
            deductions_detail: [
              ...(Number(result.breakdown.ccss_worker_crc)
                ? [
                    {
                      concept: 'CCSS Trabajador',
                      amount: Number(result.breakdown.ccss_worker_crc),
                    },
                  ]
                : []),
              ...(Number(result.breakdown.banco_popular_crc)
                ? [
                    {
                      concept: 'Banco Popular',
                      amount: Number(result.breakdown.banco_popular_crc),
                    },
                  ]
                : []),
              ...(Number(result.breakdown.renta_crc)
                ? [
                    {
                      concept: 'Impuesto Renta',
                      amount: Number(result.breakdown.renta_crc),
                    },
                  ]
                : []),
              ...(Array.isArray(result.breakdown.extras)
                ? result.breakdown.extras.map((e: any) => ({
                    concept: `Deducción (${
                      e.type === 'FIXED' ? 'Fija' : 'Porc.'
                    })`,
                    amount: Number(e.applied || 0),
                  }))
                : []),
            ],
          }
        : {}),
    };

    const line = this.lineRepo.create(payload);
    const saved = await this.lineRepo.save(line);

    await this.logs.createLog('system', 'PAYROLL_EMPLOYEE_CALCULATED', {
      run_id: payroll_run_id,
      employee_id,
      org_id,
    });

    await this.histories.create('payroll_runs', payroll_run_id, 'UPDATE', org_id, {
      calc_employee: employee_id,
    });

    return saved;
  }

  listRuns(org_id: string) {
    return this.runRepo.find({ where: { org_id } });
  }

  getRun(org_id: string, run_id: string) {
    return this.runRepo.findOne({ where: { id: run_id, org_id } });
  }

  listLines(org_id: string, run_id: string) {
    return this.lineRepo.find({ where: { org_id, payroll_run_id: run_id } });
  }

  /** Convierte string/number a number seguro. */
  private num(v: any): number {
    if (typeof v === 'number') return isFinite(v) ? v : 0;
    if (v == null) return 0;
    const s = String(v).replace(/[^\d.\-]/g, '');
    const n = Number(s);
    return isFinite(n) ? n : 0;
  }

  /** Parsea valores como "₡12,345.67" a number. */
  private parseCRC(v: string | number): number {
    if (typeof v === 'number') return isFinite(v) ? v : 0;
    if (!v) return 0;
    const s = String(v).replace(/[₡₵₲$€¥£,\s]/g, '');
    const n = Number(s);
    return isFinite(n) ? n : 0;
  }

  /** Formatea números a CRC (simple). */
  private formatCRC(v: number): string {
    const n = isFinite(v) ? v : 0;
    return `₡${n.toFixed(2)}`;
  }

  /** Fila de devengado para la tabla del PDF. */
  private dev(concepto: string, monto: number, cantidad: string | number = '') {
    return {
      concepto,
      cantidad:
        cantidad === undefined || cantidad === null ? '' : String(cantidad),
      monto: this.formatCRC(monto),
    };
  }

  /** Fila de deducción para la tabla del PDF. */
  private ded(concepto: string, monto: number) {
    return {
      concepto,
      monto: this.formatCRC(monto),
    };
  }

  /**
   * Construye el desglose Devengados / Deducciones / Totales
   * a partir de una PayrollLine.
   * - Si existe `line.breakdown` (resultado del motor deducciones), lo usa.
   * - Si no, mantiene el comportamiento anterior (stub).
   */
  public buildReceiptBreakdown(line: PayrollLine) {
    const hasBreakdown =
      (line as any)?.breakdown && typeof (line as any).breakdown === 'object';

    if (hasBreakdown) {
      const b = (line as any).breakdown;

      const gross = this.num(b.gross);
      const overtime = this.num(b.overtime_crc);
      const bonuses = this.num(b.bonuses_crc);
      const totalDed = this.num(b.total_deductions_crc);
      const net = this.num(b.net_pay_crc);

      const period = b?.period ?? {};
      const innerBk = b?.breakdown ?? {};

      // cantidades
      const daysWorked = this.num((period as any)?.days_worked);
      const incapDays = this.num((period as any)?.incap_days);
      const incapPaid = this.num((innerBk as any)?.incap_company_paid_crc);

      const devengados = [
        this.dev(
          'Días Laborados',
          Math.max(0, gross - overtime - bonuses),
          daysWorked ? String(daysWorked) : '',
        ),
        this.dev('Horas Extras', overtime, (line as any).overtime_hours ?? ''),
        ...(incapDays > 0 && incapPaid > 0
          ? [
              this.dev(
                'Días Incapacitados',
                incapPaid,
                String(incapDays),
              ),
            ]
          : []),
        this.dev('Bonos', bonuses, ''),
      ];

      const deducciones = [
        ...(this.num((innerBk as any)?.ccss_worker_crc)
          ? [
              this.ded(
                'CCSS Trabajador',
                this.num((innerBk as any).ccss_worker_crc),
              ),
            ]
          : []),
        ...(this.num((innerBk as any)?.banco_popular_crc)
          ? [
              this.ded(
                'Banco Popular',
                this.num((innerBk as any).banco_popular_crc),
              ),
            ]
          : []),
        ...(this.num((innerBk as any)?.renta_crc)
          ? [
              this.ded(
                'Impuesto Renta',
                this.num((innerBk as any).renta_crc),
              ),
            ]
          : []),
        ...(Array.isArray((innerBk as any)?.extras)
          ? (innerBk as any).extras.map((e: any) =>
              this.ded(
                `Deducción (${e.type === 'FIXED' ? 'Fija' : 'Porcentaje'})`,
                this.num(e.applied),
              ),
            )
          : []),
      ];

      return {
        devengados,
        deducciones,
        totales: {
          totalDevengado: this.formatCRC(gross),
          totalDeducciones: this.formatCRC(totalDed),
          neto: this.formatCRC(net),
        },
        // Exponemos también period y breakdown para que el PDF pueda leer
        period,
        breakdown: innerBk,
        raw: {
          totalDevengado: gross,
          totalDeducciones: totalDed,
          neto: net,
          period,
          breakdown: innerBk,
        },
      };
    }

    // ───── Compatibilidad: comportamiento previo (sin breakdown) ─────
    const base = this.num((line as any).base_salary);
    const overtime = this.num((line as any).overtime);
    const bonuses = this.num((line as any).bonuses);
    const ded = this.num((line as any).deductions);
    const net = this.num((line as any).net_pay);

    const daysWorked = this.num((line as any).days_worked);
    const overtimeHours = this.num((line as any).overtime_hours);

    const devengados = [
      this.dev(
        'Días Laborados',
        base,
        daysWorked ? daysWorked.toString() : '',
      ),
      this.dev(
        'Horas Extras',
        overtime,
        overtimeHours ? overtimeHours.toString() : '',
      ),
      ...(Array.isArray((line as any).earnings_detail)
        ? (line as any).earnings_detail.map((it: any) =>
            this.dev(
              it.concept || 'Otro ingreso',
              Number(it.amount || 0),
              it.qty || '',
            ),
          )
        : []),
      this.dev('Bonificación ordinaria', bonuses, ''),
    ];

    const totalDev =
      base +
      overtime +
      bonuses +
      (Array.isArray((line as any).earnings_detail)
        ? (line as any).earnings_detail.reduce(
            (s: number, it: any) => s + (Number(it.amount) || 0),
            0,
          )
        : 0);

    const deducciones = [
      ...(Array.isArray((line as any).deductions_detail)
        ? (line as any).deductions_detail.map((it: any) =>
            this.ded(it.concept || 'Deducción', Number(it.amount || 0)),
          )
        : []),
    ];

    if (deducciones.length === 0 && ded > 0) {
      deducciones.push(this.ded('Total Deducciones', ded));
    }

    const totalDed = deducciones.length
      ? deducciones.reduce((s, it) => s + this.parseCRC(it.monto), 0)
      : ded;

    const totalNeto = net || Math.max(0, totalDev - totalDed);

    return {
      devengados,
      deducciones,
      totales: {
        totalDevengado: this.formatCRC(totalDev),
        totalDeducciones: this.formatCRC(totalDed),
        neto: this.formatCRC(totalNeto),
      },
      raw: {
        totalDevengado: totalDev,
        totalDeducciones: totalDed,
        neto: totalNeto,
      },
    };
  }
}
