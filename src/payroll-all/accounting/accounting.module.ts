import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PayrollLine } from '../payroll/entities/payroll-line.entity';
import { AccountingService } from './accounting.service';
import { AccountingController } from './accounting.controller';


@Module({
imports: [TypeOrmModule.forFeature([PayrollLine])],
controllers: [AccountingController],
providers: [AccountingService],
})
export class AccountingModule {}