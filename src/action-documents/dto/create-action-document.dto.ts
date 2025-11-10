import { IsDateString, IsNotEmpty, IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateActionDocumentDto {
  @ApiProperty({ description: 'ID de la acción asociada al documento' })
  @IsUUID()
  @IsNotEmpty()
  action_id: string;

  @ApiProperty({
    description: 'Nombre del archivo',
    example: 'memorando_amonestacion.pdf',
  })
  @IsString()
  @IsNotEmpty()
  file_name: string;

  @ApiProperty({
    description: 'Tipo de documento (ejemplo: PDF, Word, etc.)',
    example: 'PDF',
  })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiProperty({
    description: 'Fecha de carga del documento',
    example: '2025-10-01',
  })
  @IsDateString()
  @IsNotEmpty()
  uploaded_at: string;

  @ApiProperty({
    description: 'Nombre del usuario que subió el documento',
    example: 'rrhh_admin',
  })
  @IsString()
  @IsNotEmpty()
  uploaded_by: string;
}
