import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { DeductionRule } from './entities/deduction-rule.entity';
import { ActiveDeduction } from './entities/active-deduction.entity';

import { DeductionsService } from './deductions.service';
import { DeductionsController } from './deductions.controller';

@Module({
  imports: [TypeOrmModule.forFeature([DeductionRule, ActiveDeduction])],
  controllers: [DeductionsController],
  providers: [DeductionsService],
  exports: [DeductionsService], // usado por payroll.service.ts
})
export class DeductionsModule {}
