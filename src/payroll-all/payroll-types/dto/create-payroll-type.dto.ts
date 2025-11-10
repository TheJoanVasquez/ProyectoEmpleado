import { IsUUID, IsIn, IsOptional, IsString, Length } from 'class-validator';
import type { PayrollPeriodicity } from '../entities/payroll-type.entity';


export class CreatePayrollTypeDto {
@IsUUID()
org_id: string;


@IsString()
@Length(2, 120)
name: string;


@IsIn(['WEEKLY', 'BIWEEKLY', 'MONTHLY'])
periodicity: PayrollPeriodicity;


@IsOptional()
@IsString()
description?: string;
}