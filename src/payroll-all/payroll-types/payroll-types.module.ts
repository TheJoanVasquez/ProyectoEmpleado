import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PayrollType } from './entities/payroll-type.entity';
import { PayrollTypesService } from './payroll-types.service';
import { PayrollTypesController } from './payroll-types.controller';


@Module({
imports: [TypeOrmModule.forFeature([PayrollType])],
controllers: [PayrollTypesController],
providers: [PayrollTypesService],
exports: [TypeOrmModule, PayrollTypesService],
})
export class PayrollTypesModule {}