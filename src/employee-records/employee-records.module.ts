import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmployeeRecord } from './entities/employee-record.entity';
import { EmployeeRecordsService } from './employee-records.service';
import { EmployeeRecordsController } from './employee-records.controller';
import { HistoriesModule } from '../histories/histories.module';
import { LogsModule } from '../logs/logs.module';
import { RecordDocumentsModule } from '../record-documents/record-documents.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([EmployeeRecord]),
    HistoriesModule,
    LogsModule,
    RecordDocumentsModule,
  ],
  controllers: [EmployeeRecordsController],
  providers: [EmployeeRecordsService],
  exports: [EmployeeRecordsService],
})
export class EmployeeRecordsModule {}
