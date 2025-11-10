import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, In } from 'typeorm';
import { PayrollRun } from '../payroll/entities/payroll-run.entity';
import { PayrollLine } from '../payroll/entities/payroll-line.entity';


@Injectable()
export class PayrollReportsService {
constructor(
@InjectRepository(PayrollRun) private readonly runRepo: Repository<PayrollRun>,
@InjectRepository(PayrollLine) private readonly lineRepo: Repository<PayrollLine>,
) {}

async query({ org_id, start_date, end_date, dept_id, payroll_type_ids, status }: any) {
const runs = await this.runRepo.find({
where: {
org_id,
...(start_date && end_date ? { start_date: Between(start_date, end_date) } : {}),
...(status ? { status } : {}),
...(payroll_type_ids?.length ? { payroll_type_id: In(payroll_type_ids) } : {}),
} as any,
order: { start_date: 'ASC' },
});
const runIds = runs.map(r => r.id);
const lines = runIds.length ? await this.lineRepo.find({ where: { org_id, payroll_run_id: In(runIds) } as any }) : [];


// (Opcional) Filtrar por departamento si PayrollLine incluye dept_id; si no, unir con employees.


// Totales y promedios
const totals = lines.reduce((acc, l) => {
const toNum = (s: any) => Number(s || 0);
acc.base += toNum(l.base_salary);
acc.ot += toNum(l.overtime);
acc.bon += toNum(l.bonuses);
acc.ded += toNum(l.deductions);
acc.net += toNum(l.net_pay);
return acc;
}, { base: 0, ot: 0, bon: 0, ded: 0, net: 0 });

const avg = lines.length ? {
base: totals.base / lines.length,
ot: totals.ot / lines.length,
bon: totals.bon / lines.length,
ded: totals.ded / lines.length,
net: totals.net / lines.length,
} : { base: 0, ot: 0, bon: 0, ded: 0, net: 0 };


return { runs, lines, totals, avg };
}


// Stubs de exportación (integra exceljs y pdfkit/pdfmake en producción)
async exportExcel(payload: any): Promise<Buffer> {
const csv = 'col1,col2\nvalue1,value2\n';
return Buffer.from(csv, 'utf8');
}


async exportPDF(payload: any): Promise<Buffer> {
const txt = 'PDF payroll report placeholder';
return Buffer.from(txt, 'utf8');
}
}