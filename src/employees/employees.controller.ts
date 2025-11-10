import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Param,
  Body,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { EmployeesService } from './employees.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';

@ApiTags('Empleados')
@Controller('employees')
export class EmployeesController {
  constructor(private readonly service: EmployeesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear un nuevo empleado' })
  @ApiResponse({ status: 201, description: 'Empleado creado correctamente' })
  create(@Body() dto: CreateEmployeeDto) {
    return this.service.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar un empleado por ID y organización' })
  @ApiParam({ name: 'id', description: 'ID del empleado' })
  @ApiQuery({ name: 'org_id', required: true, description: 'ID de la organización' })
  @ApiResponse({ status: 200, description: 'Empleado actualizado correctamente' })
  update(
    @Param('id') id: string,
    @Query('org_id') org_id: string,
    @Body() dto: UpdateEmployeeDto,
  ) {
    return this.service.update(id, org_id, dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar un empleado por ID' })
  @ApiParam({ name: 'id', description: 'ID del empleado' })
  @ApiQuery({ name: 'org_id', required: true, description: 'ID de la organización' })
  @ApiQuery({
    name: 'include_deleted',
    required: false,
    description: 'Incluir eliminados lógicamente (true/false)',
  })
  @ApiResponse({ status: 200, description: 'Empleado encontrado' })
  findOne(
    @Param('id') id: string,
    @Query('org_id') org_id: string,
    @Query('include_deleted') includeDeleted = false,
  ) {
    return this.service.findById(id, org_id, includeDeleted);
  }

  @Get()
  @ApiOperation({ summary: 'Listar empleados de una organización' })
  @ApiQuery({ name: 'org_id', required: true, description: 'ID de la organización' })
  @ApiQuery({
    name: 'include_deleted',
    required: false,
    description: 'Incluir eliminados lógicamente (true/false)',
  })
  @ApiResponse({ status: 200, description: 'Lista de empleados' })
  findAll(
    @Query('org_id') org_id: string,
    @Query('include_deleted') includeDeleted = 'false',
  ) {
    const include = includeDeleted === 'true';
    return this.service.findAllByOrg(org_id, include);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Eliminar (soft delete) un empleado por ID y organización' })
  @ApiParam({ name: 'id', description: 'ID del empleado a eliminar' })
  @ApiQuery({ name: 'org_id', required: true, description: 'ID de la organización' })
  @ApiResponse({ status: 200, description: 'Empleado eliminado correctamente' })
  @ApiResponse({ status: 404, description: 'Empleado no encontrado o no pertenece al org_id' })
  remove(
    @Param('id') id: string,
    @Query('org_id') org_id: string,
  ) {
    return this.service.remove(id, org_id);
  }
}
