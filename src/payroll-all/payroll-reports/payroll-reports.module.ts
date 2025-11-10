import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PayrollRun } from '../payroll/entities/payroll-run.entity';
import { PayrollLine } from '../payroll/entities/payroll-line.entity';
import { PayrollReportsService } from './payroll-reports.service';
import { PayrollReportsController } from './payroll-reports.controller';


@Module({
imports: [TypeOrmModule.forFeature([PayrollRun, PayrollLine])],
controllers: [PayrollReportsController],
providers: [PayrollReportsService],
})
export class PayrollReportsModule {}