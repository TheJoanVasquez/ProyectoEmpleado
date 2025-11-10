import {
  IsUUID,
  IsString,
  Length,
  IsIn,
  IsNumber,
  IsOptional,
  IsDateString,
} from 'class-validator';

export class CreateDeductionRuleDto {
  @IsUUID()
  org_id: string;

  @IsString()
  @Length(2, 120)
  name: string;

  @IsIn(['PERCENT', 'FIXED', 'FORMULA'])
  type: 'PERCENT' | 'FIXED' | 'FORMULA';

  @IsNumber()
  value: number;

  @IsOptional()
  @IsNumber()
  cap?: number;

  @IsDateString()
  valid_from: string;

  @IsOptional()
  @IsDateString()
  valid_to?: string;

  @IsOptional()
  system?: boolean;
}
