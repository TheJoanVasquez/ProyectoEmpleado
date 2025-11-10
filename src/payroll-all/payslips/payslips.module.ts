// src/payroll-all/payslips/payslips.module.ts
import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PayslipsController } from './payslips.controller';
import { PayslipsService } from './payslips.service';
import { PayrollRun } from '../payroll/entities/payroll-run.entity';
import { PayrollLine } from '../payroll/entities/payroll-line.entity';
import { PayrollModule } from '../payroll/payroll.module';

// 👇 importa tu módulo de empleados
import { EmployeesModule } from '../../employees/employees.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([PayrollRun, PayrollLine]),
    EmployeesModule,
    forwardRef(() => PayrollModule), // 👈
  ],
  controllers: [PayslipsController],
  providers: [PayslipsService],
  exports: [PayslipsService],
})
export class PayslipsModule {}
