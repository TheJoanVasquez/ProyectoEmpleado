import { Controller, Post, Body, Get, Query } from '@nestjs/common';
import { DeductionsService } from './deductions.service';
import { CreateDeductionRuleDto } from './dto/create-deduction-rule.dto';
import { ActivateDeductionDto } from './dto/activate-deduction.dto';

@Controller('deductions')
export class DeductionsController {
  constructor(private readonly service: DeductionsService) {}

  // Crear regla (opcional: para préstamos/embargos parametrizables por org)
  @Post('rules')
  createRule(@Body() dto: CreateDeductionRuleDto) {
    return this.service.createRule(dto);
  }

  // Asignar deducción a empleado (vigente por fechas)
  @Post('active')
  activate(@Body() dto: ActivateDeductionDto) {
    return this.service.activate(dto);
  }

  // Listar deducciones activas vigentes a una fecha (default hoy)
  @Get('active')
  listActive(
    @Query('org_id') org_id: string,
    @Query('employee_id') employee_id?: string,
    @Query('on_date') on_date?: string,
  ) {
    return this.service.listActive(org_id, employee_id, on_date);
  }

  // Simulador: aplica CR + activas y devuelve desglose/total
  @Post('simulate')
  simulate(@Body() body: any) {
    return this.service.computeAll(body.org_id, body.employee_id, body);
  }
}
