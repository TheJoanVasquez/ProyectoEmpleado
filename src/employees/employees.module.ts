// src/employees/employees.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Employee } from './entities/employee.entity';
import { EmployeesService } from './employees.service';
import { EmployeesController } from './employees.controller';
import { LogsModule } from '../logs/logs.module';
import { HistoriesModule } from '../histories/histories.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Employee]),
    LogsModule,
    HistoriesModule,
  ],
  controllers: [EmployeesController],
  providers: [EmployeesService],
  exports: [EmployeesService], // 
})
export class EmployeesModule {}
