// src/payroll/dto/calc-request.dto.ts
import {
  IsUUID,
  IsOptional,
  IsIn,
  IsDateString,
  IsNumber,
  IsBoolean,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class IncapacityItemDto {
  @IsDateString()
  start_date: string; // ISO (inclusive)

  @IsDateString()
  end_date: string; // ISO (inclusive)

  // % que paga la empresa sobre salario base diario (ej. 60 = 60%)
  @IsNumber()
  percent_company: number;

  // % estimado que cubriría CCSS (solo informativo en el recibo)
  @IsOptional()
  @IsNumber()
  percent_ccss?: number;

  // metadatos opcionales
  @IsOptional()
  @IsBoolean()
  approved?: boolean;

  @IsOptional()
  reason?: string;
}

export class CalcRequestDto {
  @IsUUID()
  org_id: string;

  @IsUUID()
  payroll_run_id: string;

  // ── Campos opcionales que tu servicio ya usa en computeAll (no rompen lo actual)
  @IsOptional()
  @IsIn(['WEEKLY', 'BIWEEKLY', 'MONTHLY'])
  periodicity?: 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY';

  @IsOptional()
  @IsDateString()
  period_start?: string;

  @IsOptional()
  @IsDateString()
  period_end?: string;

  @IsOptional()
  @IsNumber()
  base_monthly_crc?: number;

  @IsOptional()
  @IsNumber()
  hourly_rate?: number;

  @IsOptional()
  @IsNumber()
  overtime_hours?: number;

  @IsOptional()
  @IsNumber()
  bonuses?: number;

  @IsOptional()
  @IsNumber()
  dependents_children?: number;

  @IsOptional()
  @IsBoolean()
  spouse_credit?: boolean;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => IncapacityItemDto)
  incapacities?: IncapacityItemDto[];
}
