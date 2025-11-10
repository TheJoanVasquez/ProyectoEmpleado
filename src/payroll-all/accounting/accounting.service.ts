import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PayrollLine } from '../payroll/entities/payroll-line.entity';


@Injectable()
export class AccountingService {
constructor(@InjectRepository(PayrollLine) private readonly lineRepo: Repository<PayrollLine>) {}


async validateTotals(org_id: string, payroll_run_id: string) {
const lines = await this.lineRepo.find({ where: { org_id, payroll_run_id } });
if (!lines.length) throw new BadRequestException('No lines');
const sum = (k: keyof PayrollLine) => lines.reduce((a, l) => a + Number((l as any)[k] || 0), 0);
const base = sum('base_salary');
const ot = sum('overtime');
const bon = sum('bonuses');
const ded = sum('deductions');
const net = sum('net_pay');
const control = (base + ot + bon - ded).toFixed(2);
const ok = Number(control) === Number(net.toFixed(2));
return { base, ot, bon, ded, net, control: Number(control), ok };
}


async flatFile(org_id: string, payroll_run_id: string): Promise<Buffer> {
const lines = await this.lineRepo.find({ where: { org_id, payroll_run_id } });
const rows = lines.map(l => `${l.employee_id}|${l.base_salary}|${l.overtime}|${l.bonuses}|${l.deductions}|${l.net_pay}`);
return Buffer.from(rows.join('\n'), 'utf8');
}
}