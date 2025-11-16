import { Injectable, NotFoundException } from '@nestjs/common';
import PdfPrinter from 'pdfmake';
import type {
  TDocumentDefinitions,
  TableCell,
  Alignment,
  Margins,
} from 'pdfmake/interfaces';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PayrollRun } from '../payroll/entities/payroll-run.entity';
import { PayrollLine } from '../payroll/entities/payroll-line.entity';
import { EmployeesService } from '../../employees/employees.service';
import { PayrollService } from '../payroll/payroll.service';
import * as fs from 'fs';
import * as path from 'path';

const fonts = {
  Helvetica: {
    normal: 'Helvetica',
    bold: 'Helvetica-Bold',
    italics: 'Helvetica-Oblique',
    bolditalics: 'Helvetica-BoldOblique',
  },
};

@Injectable()
export class PayslipsService {
  constructor(
    @InjectRepository(PayrollRun)
    private readonly runRepo: Repository<PayrollRun>,
    @InjectRepository(PayrollLine)
    private readonly lineRepo: Repository<PayrollLine>,
    private readonly employees: EmployeesService,
    private readonly payrollService: PayrollService,
  ) {}

  async authorize(_viewer: { id: string; role: string }, _employeeId: string): Promise<void> {
    return;
  }

  async getLine(orgId: string, runId: string, employeeId: string): Promise<PayrollLine> {
    const run = await this.runRepo.findOne({ where: { id: runId, org_id: orgId } });
    if (!run) throw new NotFoundException('PayrollRun no encontrado');

    const line = await this.lineRepo.findOne({
      where: { org_id: orgId, payroll_run_id: runId, employee_id: employeeId },
    });
    if (!line) throw new NotFoundException('No hay PayrollLine para ese empleado en el run');

    return line;
  }

  async toPDF(line: PayrollLine): Promise<Buffer> {
    return this.generatePdfFromDB(line.org_id, line.payroll_run_id, line.employee_id);
  }

  async generatePdfFromDB(orgId: string, runId: string, employeeId: string): Promise<Buffer> {
    const payload = await this.buildPayloadFromDB(orgId, runId, employeeId);
    return this.generatePdf(payload);
  }

  private async buildPayloadFromDB(orgId: string, runId: string, employeeId: string) {
    const run = await this.runRepo.findOne({ where: { id: runId, org_id: orgId } });
    if (!run) throw new NotFoundException('PayrollRun no encontrado');

    const line = await this.lineRepo.findOne({
      where: { org_id: orgId, payroll_run_id: runId, employee_id: employeeId },
    });
    if (!line) throw new NotFoundException('No hay PayrollLine para ese empleado en el run');

    const emp = await this.employees.findById(employeeId, orgId, false);
    const fullName = [emp.first_name, (emp.middle_name || '').trim(), emp.last_name]
      .filter(Boolean)
      .join(' ');

    const empleado = {
      nombre: fullName || '—',
      departamento: '—',
      puesto: '—',
      codigo: '—',
      identificacion: emp.national_id || '—',
      fechaIngreso: this.fmtDate(emp.hire_date) ?? '—',
      salarioMensual: this.printCRC(
        this.num(emp.salary) || this.num((line as any).base_salary) || 0,
      ),
    };

    // Breakdown desde nómina (tipado any para tolerar campos opcionales)
    const breakdown: any = this.payrollService.buildReceiptBreakdown(line as any);

    // Líneas
    const devengados: any[] = Array.isArray(breakdown?.devengados) ? breakdown.devengados : [];
    const deducciones: any[] = Array.isArray(breakdown?.deducciones) ? breakdown.deducciones : [];

    // Totales
    const totalDevNum =
      this.asNumber(breakdown?.raw?.totalDevengado) ??
      this.parseAmount(breakdown?.totales?.totalDevengado) ??
      0;

    const totalDedNum =
      this.asNumber(breakdown?.raw?.totalDeducciones) ??
      this.parseAmount(breakdown?.totales?.totalDeducciones) ??
      0;

    const netoNum =
      this.asNumber(breakdown?.raw?.neto) ??
      this.parseAmount(breakdown?.totales?.neto) ??
      totalDevNum - totalDedNum;

    // Datos mínimos para la fila "Días Incapacitados" y "Vacaciones sin goce"
    const period: any = breakdown?.period ?? breakdown?.raw?.period ?? {};
    const details: any = breakdown?.raw?.details ?? {};
    const bk: any = breakdown?.raw?.breakdown ?? breakdown?.breakdown ?? {};

    const periodoData = {
      // ya existente
      diasIncapacidad: this.coalesceNumber(period?.incap_days, details?.incap_days) ?? 0,
      incapEmpresaCRC:
        this.coalesceNumber(bk?.incap_company_paid_crc, breakdown?.incap_company_paid_crc) ?? 0,

      // NUEVO: días vacaciones / permisos sin goce de salario
      unpaidLeaveDays:
        this.coalesceNumber(period?.unpaid_leave_days, details?.unpaid_leave_days) ?? 0,

      // NUEVO: monto no pagado por esos días (solo informativo, no cambiamos lógica)
      unpaidLeaveCRC:
        this.coalesceNumber(bk?.unpaid_leave_crc, breakdown?.unpaid_leave_crc) ?? 0,
    };

    return {
      empresa: 'ANALYTICA HUB',
      logoPath: path.join(process.cwd(), 'assets', 'logo-analyticahub.png'),
      titulo: 'Recibo de Pago',
      organizacionId: orgId,
      periodoRun: `${this.fmtDate(run.start_date)} - ${this.fmtDate(run.end_date)}`,
      empleadoId: employeeId,
      empleado,

      // para PDF
      periodoData,

      devengados,
      totalDevengados: this.printCRC(totalDevNum),
      deducciones,
      totalDeducciones: this.printCRC(totalDedNum),
      totalDepositar: this.printCRC(netoNum),
    };
  }

  private async generatePdf(payload: any): Promise<Buffer> {
    const printer = new PdfPrinter(fonts);

    // Logo
    let logoBase64: string | undefined;
    try {
      const logoBuffer = fs.readFileSync(payload.logoPath);
      logoBase64 = logoBuffer.toString('base64');
    } catch {
      logoBase64 = undefined;
    }

    const devs: any[] = Array.isArray(payload.devengados) ? payload.devengados : [];
    const deds: any[] = Array.isArray(payload.deducciones) ? payload.deducciones : [];

    // ───────────────
    // Fila DÍAS INCAPACITADOS 
    // ───────────────
    const diasIncap = payload?.periodoData?.diasIncapacidad ?? 0;
    const incapEmpresaCRC = this.num(payload?.periodoData?.incapEmpresaCRC ?? 0);

    const incapRow = {
      concepto: 'Días Incapacitados',
      cantidad: String(diasIncap),
      moneda: '₡',
      monto: this.printAmount(incapEmpresaCRC), // aunque sea 0.00
    };

    // ───────────────
    // Fila DÍAS VACACIONES SIN GOCE DE SALARIO
    // ───────────────
    const unpaidLeaveDays = payload?.periodoData?.unpaidLeaveDays ?? 0;
    const unpaidLeaveCRC = this.num(payload?.periodoData?.unpaidLeaveCRC ?? 0);

    const unpaidLeaveRow = {
      concepto: 'Días Vacaciones sin Goce de Salario',
      cantidad: String(unpaidLeaveDays),
      moneda: '₡',
      // Importante: mostramos el monto para información, pero NO tocamos los totales,
      // que vienen ya calculados en breakdown.
      monto: this.printAmount(unpaidLeaveCRC),
    };

    // Si ya existe una fila de incapacidad, la reemplazamos; si no, la insertamos.
    let devRows = [...devs];
    const idxIncap = devRows.findIndex(
      (d) => typeof d?.concepto === 'string' && /incapac/i.test(d.concepto),
    );
    if (idxIncap >= 0) {
      devRows[idxIncap] = incapRow;
    } else {
      const idxLaborados = devRows.findIndex(
        (d) => typeof d?.concepto === 'string' && /laborad/i.test(d.concepto),
      );
      if (idxLaborados >= 0) devRows.splice(idxLaborados + 1, 0, incapRow);
      else devRows.push(incapRow);
    }

    // Insertamos la fila de vacaciones sin goce sólo si hay días (>0)
    if (unpaidLeaveDays > 0) {
      const idxVac = devRows.findIndex(
        (d) =>
          typeof d?.concepto === 'string' &&
          /vacac/i.test(d.concepto) &&
          /goce/i.test(d.concepto),
      );
      if (idxVac >= 0) {
        devRows[idxVac] = unpaidLeaveRow;
      } else {
        // Intentamos colocarla después de "Días Incapacitados" si existe
        const idxAfterIncap = devRows.findIndex(
          (d) => typeof d?.concepto === 'string' && /Incapacitados/i.test(d.concepto),
        );
        if (idxAfterIncap >= 0) {
          devRows.splice(idxAfterIncap + 1, 0, unpaidLeaveRow);
        } else {
          devRows.push(unpaidLeaveRow);
        }
      }
    }

    // DEVENGADOS
    const devBody: TableCell[][] = [
      [
        { text: 'Concepto', bold: true },
        { text: 'Cant.', alignment: 'right', bold: true },
        { text: '', bold: true },
        { text: 'Monto', alignment: 'right', bold: true },
      ],
      ...devRows.map((d: any) => [
        d.concepto ?? '—',
        { text: d.cantidad ?? '', alignment: 'right' as Alignment },
        { text: d.moneda ?? '₡', alignment: 'right' as Alignment },
        { text: d.monto ?? '0.00', alignment: 'right' as Alignment },
      ]),
      ['', '', '', ''],
      [
        { text: 'Total Devengados', colSpan: 3, alignment: 'left' as Alignment, bold: true },
        '',
        '',
        { text: payload.totalDevengados, alignment: 'right' as Alignment, bold: true },
      ],
    ];

    // DEDUCCIONES
    const dedBody: TableCell[][] = [
      [
        { text: 'Concepto', bold: true },
        { text: '', bold: true },
        { text: 'Monto', alignment: 'right', bold: true },
      ],
      ...deds.map((d: any) => [
        d.concepto ?? '—',
        { text: d.moneda ?? '₡', alignment: 'right' as Alignment },
        { text: d.monto ?? '0.00', alignment: 'right' as Alignment },
      ]),
      ['', '', ''],
      [
        { text: 'Total Deducciones', colSpan: 2, alignment: 'left' as Alignment, bold: true },
        '',
        { text: payload.totalDeducciones, alignment: 'right' as Alignment, bold: true },
      ],
    ];

    const doc: TDocumentDefinitions = {
      pageSize: 'LETTER',
      pageMargins: [40, 40, 40, 40],
      defaultStyle: { font: 'Helvetica', fontSize: 9 },
      content: [
        ...(logoBase64
          ? [
              {
                image: `data:image/png;base64,${logoBase64}`,
                width: 120,
                alignment: 'left' as const,
                margin: [0, 0, 0, 10] as Margins,
              },
            ]
          : []),

        {
          columns: [
            { text: payload.empresa, style: 'titleLeft' },
            {
              text: payload.titulo ?? 'Recibo de Pago',
              style: 'titleRight',
              alignment: 'right' as Alignment,
            },
          ],
          margin: [0, 0, 0, 8] as Margins,
        },

        { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 1 }] },

        // Encabezado compacto
        {
          margin: [0, 6, 0, 10] as Margins,
          style: 'meta',
          table: {
            widths: ['*'],
            body: [
              [
                {
                  columns: [
                    { text: `Organización: ${payload.organizacionId ?? '—'}` },
                    { text: `Período (Run): ${payload.periodoRun ?? '—'}` },
                    { text: `Empleado: ${payload.empleadoId ?? '—'}` },
                  ],
                },
              ],
            ],
          },
          layout: 'noBorders',
        },

        // Datos del empleado
        {
          margin: [0, 2, 0, 8] as Margins,
          stack: [
            { text: 'DATOS DEL EMPLEADO', style: 'section' },
            {
              columns: [
                {
                  width: '50%',
                  table: {
                    widths: [110, '*'],
                    body: [
                      ['Nombre', payload.empleado.nombre],
                      ['Departamento', payload.empleado.departamento],
                      ['Puesto', payload.empleado.puesto || '—'],
                    ],
                  },
                  layout: 'noBorders',
                },
                {
                  width: '50%',
                  table: {
                    widths: [110, '*'],
                    body: [
                      ['Código', payload.empleado.codigo],
                      ['Identificación', payload.empleado.identificacion],
                      ['Fecha Ingreso', payload.empleado.fechaIngreso],
                      ['Salario Mensual', payload.empleado.salarioMensual],
                    ],
                  },
                  layout: 'noBorders',
                },
              ],
              columnGap: 20,
            },
          ],
        },

        // Tablas
        {
          columns: [
            {
              width: '50%',
              stack: [
                { text: 'DEVENGADOS', style: 'section' },
                {
                  table: { widths: ['*', 40, 15, 80], body: devBody },
                  layout: { paddingTop: () => 2, paddingBottom: () => 2 },
                },
              ],
            },
            {
              width: '50%',
              stack: [
                { text: 'DEDUCCIONES', style: 'section' },
                {
                  table: { widths: ['*', 15, 80], body: dedBody },
                  layout: { paddingTop: () => 2, paddingBottom: () => 2 },
                },
              ],
            },
          ],
          columnGap: 20,
          margin: [0, 6, 0, 10] as Margins,
        },

        { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 1 }] },

        {
          columns: [
            { text: 'Total a Depositar:', style: 'netoLabel' },
            { text: payload.totalDepositar, style: 'netoValor', alignment: 'left' as Alignment },
          ],
          margin: [0, 8, 0, 0] as Margins,
          columnGap: 10,
        },
      ],
      styles: {
        titleLeft: { font: 'Helvetica', bold: true, fontSize: 16 },
        titleRight: { font: 'Helvetica', fontSize: 14 },
        section: { font: 'Helvetica', bold: true, fontSize: 10, margin: [0, 0, 0, 4] },
        meta: { fontSize: 8.5 },
        netoLabel: { bold: true, fontSize: 11 },
        netoValor: { bold: true, fontSize: 12 },
      },
    };

    return new Promise<Buffer>((resolve, reject) => {
      const pdf = printer.createPdfKitDocument(doc);
      const chunks: Buffer[] = [];
      pdf.on('data', (c) => chunks.push(Buffer.from(c)));
      pdf.on('end', () => resolve(Buffer.concat(chunks)));
      pdf.on('error', reject);
      pdf.end();
    });
  }

  // Helpers
  private fmtDate(d?: string | Date | null): string | undefined {
    if (!d) return undefined;
    const dt = new Date(d);
    if (isNaN(+dt)) return String(d);
    const dd = String(dt.getDate()).padStart(2, '0');
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const yyyy = dt.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }

  private num(n?: string | number | null): number {
    if (n === null || n === undefined) return 0;
    if (typeof n === 'number') return n;
    const v = Number(n);
    return isNaN(v) ? 0 : v;
  }

  private asNumber(x: any): number | undefined {
    if (typeof x === 'number' && !isNaN(x)) return x;
    return undefined;
  }

  private parseAmount(x: any): number | undefined {
    if (typeof x !== 'string') return undefined;
    // "₡ 1,234.56" -> 1234.56
    const cleaned = x.replace(/[^\d.,-]/g, '').replace(/\./g, '').replace(',', '.');
    const n = Number(cleaned);
    return isNaN(n) ? undefined : n;
  }

  private printCRC(n: number): string {
    const s = n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return `₡ ${s}`;
  }

  private dev(concepto: string, amount: number, cantidad: string = '') {
    return { concepto, cantidad, moneda: '₡', monto: this.printAmount(amount) };
  }

  private ded(concepto: string, amount: number) {
    return { concepto, moneda: '₡', monto: this.printAmount(amount) };
  }

  private printAmount(n: number): string {
    return n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  private coalesceNumber(...vals: any[]): number | undefined {
    for (const v of vals) {
      if (typeof v === 'number' && !isNaN(v)) return v;
    }
    return undefined;
  }
}
