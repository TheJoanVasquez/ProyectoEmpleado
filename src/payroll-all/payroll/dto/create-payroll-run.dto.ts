import { IsUUID, IsDateString } from 'class-validator';


export class CreatePayrollRunDto {
@IsUUID()
org_id: string;


@IsUUID()
payroll_type_id: string;


@IsDateString()
start_date: string; // YYYY-MM-DD


@IsDateString()
end_date: string; // YYYY-MM-DD
}