// src/payroll-all/payslips/payslips.controller.ts
import { Controller, Get, Query, Res, BadRequestException } from '@nestjs/common';
import type { Response } from 'express';
import { PayslipsService } from './payslips.service';

@Controller('payslips')
export class PayslipsController {
  constructor(private readonly service: PayslipsService) {}

  @Get('pdf')
  async pdf(
    @Query('org_id') org_id: string,
    @Query('run_id') run_id: string,
    @Query('employee_id') employee_id: string,
    @Query('viewer_id') viewer_id: string,
    @Query('role') role: string,
    @Res() res: Response,
  ) {
    if (!org_id || !run_id || !employee_id) {
      throw new BadRequestException('Missing required query params: org_id, run_id, employee_id');
    }

    // Si luego quieres validar viewer/role, puedes hacerlo aquí (guard o servicio)
    const buf = await this.service.generatePdfFromDB(org_id, run_id, employee_id);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="payslip.pdf"');
    res.setHeader('Content-Length', buf.length);
    return res.send(buf);
  }
}
