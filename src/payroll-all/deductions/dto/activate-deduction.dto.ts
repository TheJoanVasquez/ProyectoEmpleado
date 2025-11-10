import {
  IsUUID,
  IsIn,
  IsNumber,
  IsOptional,
  IsDateString,
} from 'class-validator';

export class ActivateDeductionDto {
  @IsUUID()
  org_id: string;

  @IsUUID()
  employee_id: string;

  @IsUUID()
  rule_id: string;

  @IsIn(['PERCENT', 'FIXED'])
  amount_type: 'PERCENT' | 'FIXED';

  @IsNumber()
  amount_value: number;

  @IsOptional()
  @IsNumber()
  cap?: number;

  @IsDateString()
  start_date: string;

  @IsOptional()
  @IsDateString()
  end_date?: string;
}
