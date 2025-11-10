import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateEmployeeRecordDto {
  @ApiProperty({ description: 'ID del empleado al que se le asigna el expediente' })
  @IsUUID()
  @IsNotEmpty()
  employee_id: string;

  @ApiProperty({
    description: 'Estado del expediente (opcional)',
    required: false,
    example: 'activo',
  })
  @IsString()
  @IsOptional()
  status?: string;

  @ApiProperty({
    description: 'Tipo de documento a adjuntar (opcional)',
    required: false,
    example: 'contrato',
  })
  @IsString()
  @IsOptional()
  doc_type?: string;

  @ApiProperty({
    description: 'Nombre del archivo adjunto (opcional)',
    required: false,
    example: 'contrato_jose_vargas.pdf',
  })
  @IsString()
  @IsOptional()
  doc_file_name?: string;

  @ApiProperty({
    description: 'Nombre del usuario que sube el documento (opcional)',
    required: false,
    example: 'rrhh_admin',
  })
  @IsString()
  @IsOptional()
  uploaded_by?: string;
}
