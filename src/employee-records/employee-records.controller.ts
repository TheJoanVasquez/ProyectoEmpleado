import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { EmployeeRecordsService } from './employee-records.service';
import { CreateEmployeeRecordDto } from './dto/create-employee-record.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';

@ApiTags('Expedientes de Empleados')
@Controller('employee-records')
export class EmployeeRecordsController {
  constructor(private readonly service: EmployeeRecordsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear un nuevo expediente para un empleado' })
  @ApiResponse({
    status: 201,
    description: 'Expediente creado correctamente',
  })
  create(@Body() dto: CreateEmployeeRecordDto) {
    return this.service.create(dto);
  }
}
