import {
  IsUUID,
  IsNotEmpty,
  IsString,
  IsEmail,
  IsDateString,
  IsOptional,
  IsNumber,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateEmployeeDto {
  @ApiProperty({ description: 'ID de la organización (UUID)' })
  @IsUUID()
  @IsNotEmpty()
  org_id: string;

  @ApiProperty({ description: 'ID del departamento (UUID)' })
  @IsUUID()
  @IsNotEmpty()
  department_id: string;

  @ApiProperty({ description: 'ID del puesto (UUID)' })
  @IsUUID()
  @IsNotEmpty()
  position_id: string;

  @ApiProperty({ description: 'Primer nombre del empleado' })
  @IsString()
  @IsNotEmpty()
  first_name: string;

  @ApiProperty({ description: 'Segundo nombre del empleado (opcional)', required: false })
  @IsString()
  @IsOptional()
  middle_name?: string;

  @ApiProperty({ description: 'Apellidos del empleado' })
  @IsString()
  @IsNotEmpty()
  last_name: string;

  @ApiProperty({ description: 'Número de identificación nacional' })
  @IsString()
  @IsNotEmpty()
  national_id: string;

  @ApiProperty({ description: 'Correo electrónico del empleado' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ description: 'Teléfono del empleado (opcional)', required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ description: 'Dirección del empleado (opcional)', required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ description: 'Fecha de contratación', example: '2025-10-01' })
  @IsDateString()
  @IsNotEmpty()
  hire_date: string;

  @ApiProperty({ description: 'Fecha de terminación (opcional)', required: false, example: '2026-05-01' })
  @IsOptional()
  @IsDateString()
  termination_date?: string;

  @ApiProperty({ description: 'Tipo de empleo (Ej: tiempo completo, medio tiempo)' })
  @IsString()
  @IsNotEmpty()
  employment_type: string;

  @ApiProperty({ description: 'Tipo de contrato (opcional)', required: false })
  @IsOptional()
  @IsString()
  contract_type?: string;

  @ApiProperty({ description: 'Salario mensual en colones (opcional)', required: false, example: 450000 })
  @IsOptional()
  @IsNumber()
  salary?: number;
}
