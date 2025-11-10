import { Controller, Get, Post, Body, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { PayrollReportsService } from './payroll-reports.service';


@Controller('payroll-reports')
export class PayrollReportsController {
constructor(private readonly service: PayrollReportsService) {}


@Get()
query(@Query() q: any) { return this.service.query(q); }


@Post('export/excel')
async excel(@Body() payload: any, @Res() res: Response) {
const buf = await this.service.exportExcel(payload);
res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
res.setHeader('Content-Disposition', 'attachment; filename="payroll-report.xlsx"');
return res.send(buf);
}
@Post('export/pdf')
async pdf(@Body() payload: any, @Res() res: Response) {
const buf = await this.service.exportPDF(payload);
res.setHeader('Content-Type', 'application/pdf');
res.setHeader('Content-Disposition', 'attachment; filename="payroll-report.pdf"');
return res.send(buf);
}
}