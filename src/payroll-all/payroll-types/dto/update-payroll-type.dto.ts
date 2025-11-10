import { PartialType } from '@nestjs/swagger';
import { CreatePayrollTypeDto } from './create-payroll-type.dto';


export class UpdatePayrollTypeDto extends PartialType(CreatePayrollTypeDto) {}