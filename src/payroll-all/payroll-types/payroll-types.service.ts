import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PayrollType } from './entities/payroll-type.entity';
import { CreatePayrollTypeDto } from './dto/create-payroll-type.dto';
import { UpdatePayrollTypeDto } from './dto/update-payroll-type.dto';


@Injectable()
export class PayrollTypesService {
constructor(@InjectRepository(PayrollType) private readonly repo: Repository<PayrollType>) {}


create(dto: CreatePayrollTypeDto) {
const entity = this.repo.create(dto);
return this.repo.save(entity);
}


findAll(org_id: string) {
return this.repo.find({ where: { org_id } });
}


async findOne(org_id: string, id: string) {
const found = await this.repo.findOne({ where: { org_id, id } });
if (!found) throw new NotFoundException('PayrollType not found');
return found;
}


async update(org_id: string, id: string, dto: UpdatePayrollTypeDto) {
const found = await this.findOne(org_id, id);
Object.assign(found, dto);
return this.repo.save(found);
}


async remove(org_id: string, id: string) {
const found = await this.findOne(org_id, id);
await this.repo.remove(found);
return { deleted: true };
}
}