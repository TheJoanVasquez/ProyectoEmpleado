import { Controller, Get, Post, Patch, Delete, Param, Body, Query } from '@nestjs/common';
import { PayrollTypesService } from './payroll-types.service';
import { CreatePayrollTypeDto } from './dto/create-payroll-type.dto';
import { UpdatePayrollTypeDto } from './dto/update-payroll-type.dto';


@Controller('payroll-types')
export class PayrollTypesController {
constructor(private readonly service: PayrollTypesService) {}


@Post()
create(@Body() dto: CreatePayrollTypeDto) {
return this.service.create(dto);
}


@Get()
list(@Query('org_id') org_id: string) {
return this.service.findAll(org_id);
}


@Get(':id')
get(@Query('org_id') org_id: string, @Param('id') id: string) {
return this.service.findOne(org_id, id);
}


@Patch(':id')
update(@Query('org_id') org_id: string, @Param('id') id: string, @Body() dto: UpdatePayrollTypeDto) {
return this.service.update(org_id, id, dto);
}


@Delete(':id')
remove(@Query('org_id') org_id: string, @Param('id') id: string) {
return this.service.remove(org_id, id);
}
}