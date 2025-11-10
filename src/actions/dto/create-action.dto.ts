import { IsDateString, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateActionDto {
  @ApiProperty({ description: 'ID del empleado al que se le registra la acción' })
  @IsUUID()
  @IsNotEmpty()
  employee_id: string;

  @ApiProperty({ description: 'Tipo de acción (ejemplo: amonestación, ascenso, suspensión)' })
  @IsString()
  @IsNotEmpty()
  action_type: string;

  @ApiProperty({ description: 'Fecha en la que se registró la acción', example: '2025-10-01' })
  @IsDateString()
  @IsNotEmpty()
  action_date: string;

  @ApiProperty({
    description: 'Fecha en la que se ejecutó la acción (opcional)',
    required: false,
    example: '2025-10-03',
  })
  @IsDateString()
  @IsOptional()
  execution_date?: string;

  @ApiProperty({
    description: 'Nombre del aprobador (opcional)',
    required: false,
  })
  @IsString()
  @IsOptional()
  approved_by?: string;

  @ApiProperty({
    description: 'Estado de la acción (ej: pendiente, aprobada, rechazada)',
    required: false,
  })
  @IsString()
  @IsOptional()
  status?: string;

  @ApiProperty({
    description: 'Nombre del documento asociado (opcional)',
    required: false,
  })
  @IsString()
  @IsOptional()
  doc_file_name?: string;

  @ApiProperty({
    description: 'Tipo de documento asociado (opcional)',
    required: false,
  })
  @IsString()
  @IsOptional()
  doc_type?: string;

  @ApiProperty({
    description: 'ID del usuario que ejecuta esta acción (opcional)',
    required: false,
  })
  @IsUUID()
  @IsOptional()
  actor_user_id?: string;
}
