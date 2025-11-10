import { Controller, Get, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { AccountingService } from './accounting.service';


@Controller('accounting')
export class AccountingController {
constructor(private readonly service: AccountingService) {}


@Get('validate')
validate(@Query('org_id') org_id: string, @Query('run_id') run_id: string) {
return this.service.validateTotals(org_id, run_id);
}


@Get('flat-file')
async flat(@Query('org_id') org_id: string, @Query('run_id') run_id: string, @Res() res: Response) {
const buf = await this.service.flatFile(org_id, run_id);
res.setHeader('Content-Type', 'text/plain');
res.setHeader('Content-Disposition', 'attachment; filename="accounting.txt"');
return res.send(buf);
}
}