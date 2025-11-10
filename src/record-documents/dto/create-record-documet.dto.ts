// src/record-documents/dto/create-record-document.dto.ts

import {
  IsUUID,
  IsNotEmpty,
  IsString,
  IsDateString,
  IsInt,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateRecordDocumentDto {
  @ApiProperty({ description: 'ID del expediente relacionado al documento' })
  @IsUUID()
  @IsNotEmpty()
  record_id: string;

  @ApiProperty({
    description: 'Nombre del archivo subido',
    example: 'contrato_renovado.pdf',
  })
  @IsString()
  @IsNotEmpty()
  file_name: string;

  @ApiProperty({
    description: 'Tipo de documento (ej: PDF, DOCX)',
    example: 'PDF',
  })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiProperty({
    description: 'Versión del documento (por ejemplo: 1, 2, 3)',
    example: 1,
  })
  @IsInt()
  @IsNotEmpty()
  version: number;

  @ApiProperty({
    description: 'Fecha de carga del documento',
    example: '2025-10-01',
  })
  @IsDateString()
  @IsNotEmpty()
  uploaded_at: string;

  @ApiProperty({
    description: 'Nombre del usuario que subió el documento',
    example: 'admin_rrhh',
  })
  @IsString()
  @IsNotEmpty()
  uploaded_by: string;
}
