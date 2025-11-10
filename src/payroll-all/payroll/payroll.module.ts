import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { PayrollRun } from './entities/payroll-run.entity';
import { PayrollLine } from './entities/payroll-line.entity';

import { PayrollService } from './payroll.service';
import { PayrollController } from './payroll.controller';

import { EmployeesModule } from '../../employees/employees.module';
import { DeductionsModule } from '../deductions/deductions.module';

// 👇 importa los módulos que proveen LogsService e HistoriesService
import { LogsModule } from '../../logs/logs.module';
import { HistoriesModule } from '../../histories/histories.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([PayrollRun, PayrollLine]),
    EmployeesModule,
    DeductionsModule,
    LogsModule,       // ← necesario para inyectar LogsService
    HistoriesModule,  // ← necesario para inyectar HistoriesService
  ],
  controllers: [PayrollController],
  providers: [PayrollService],
  exports: [PayrollService],
})
export class PayrollModule {}

