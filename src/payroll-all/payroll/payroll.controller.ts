import { Body, Controller, Get, Param, Post, Query, BadRequestException } from '@nestjs/common';
import { PayrollService } from './payroll.service';
import { CreatePayrollRunDto } from './dto/create-payroll-run.dto';
import { CalcRequestDto } from './dto/calc-request.dto';

@Controller('payroll')
export class PayrollController {
  constructor(private readonly service: PayrollService) {}

  @Post('runs')
  createRun(@Body() dto: CreatePayrollRunDto) {
    return this.service.createRun(dto);
  }

  @Post('runs/:id/close')
  close(@Param('id') id: string, @Query('org_id') org_id: string) {
    return this.service.closeRun(org_id, id);
  }

  // Calcula TODO el RUN
  @Post('calculate')
  calculate(@Body() dto: CalcRequestDto) {
    return this.service.calculate(dto);
  }

  // Calcula SOLO un empleado del RUN
  @Post('calculate-one')
  async calculateOne(@Body() body: any) {
    const { org_id, payroll_run_id, employee_id, ...rest } = body || {};
    if (!org_id || !payroll_run_id || !employee_id) {
      throw new BadRequestException('org_id, payroll_run_id y employee_id son requeridos');
    }
    // rest puede contener: periodicity, period_start, period_end,
    // base_monthly_crc, overtime_hours, bonuses, incapacities, unpaid_leaves, etc.
    return this.service.calculateEmployee(org_id, payroll_run_id, employee_id, rest);
  }

  @Get('runs')
  list(@Query('org_id') org_id: string) {
    return this.service.listRuns(org_id);
  }

  @Get('runs/:id')
  get(@Param('id') id: string, @Query('org_id') org_id: string) {
    return this.service.getRun(org_id, id);
  }

  @Get('runs/:id/lines')
  lines(@Param('id') id: string, @Query('org_id') org_id: string) {
    return this.service.listLines(org_id, id);
  }
}
