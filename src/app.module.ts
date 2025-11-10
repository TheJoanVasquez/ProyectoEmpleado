import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { typeOrmConfig } from './config/typeorm.config';

import { EmployeesModule } from './employees/employees.module';
import { UsersModule } from './users/users.module';
import { LogsModule } from './logs/logs.module';
import { HistoriesModule } from './histories/histories.module';
import { ActionsModule } from './actions/actions.module';
import { ActionDocumentsModule } from './action-documents/action-documents.module';
import { EmployeeRecordsModule } from './employee-records/employee-records.module';
import { RecordDocumentsModule } from './record-documents/record-documents.module';
import { LoggerModule } from './common/logger/logger.module';

// 👇 Nuevos módulos de nómina
import { PayrollTypesModule } from './payroll-all/payroll-types/payroll-types.module';
import { PayrollModule } from './payroll-all/payroll/payroll.module';
import { DeductionsModule } from './payroll-all/deductions/deductions.module';
import { PayrollReportsModule } from './payroll-all/payroll-reports/payroll-reports.module';
import { AccountingModule } from './payroll-all/accounting/accounting.module';
import { PayslipsModule } from './payroll-all/payslips/payslips.module';

@Module({
  imports: [
    TypeOrmModule.forRoot(typeOrmConfig),
    LoggerModule,
    EmployeesModule,
    UsersModule,
    LogsModule,
    HistoriesModule,
    ActionsModule,
    ActionDocumentsModule,
    EmployeeRecordsModule,
    RecordDocumentsModule,

    // 👇 Nuevos módulos añadidos
    PayrollTypesModule,
    PayrollModule,
    DeductionsModule,
    PayrollReportsModule,
    AccountingModule,
    PayslipsModule,
  ],
})
export class AppModule {}
