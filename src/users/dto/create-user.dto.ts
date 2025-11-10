// users/dto/create-user.dto.ts
import { IsNotEmpty, IsString, IsUUID, IsOptional, IsEmail, IsBoolean, ValidateIf, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO flexible:
 * - Acepta tu shape original (username, password, role, employee_id)
 * - Acepta el shape de tu compañera (username, passwordHash, email?, isActive?, lastLogin?)
 * - Mantiene actor_user_id opcional.
 */
export class CreateUserDto {
  @ApiProperty({ description: 'Nombre de usuario para acceder al sistema' })
  @IsString()
  @IsNotEmpty()
  username: string;

  // Tu campo original
  @ApiPropertyOptional({ description: 'Contraseña del usuario (tu shape)' })
  @ValidateIf(o => !o.passwordHash) // válido si NO viene passwordHash
  @IsString()
  @IsOptional()
  password?: string;

  // Campo de tu compañera
  @ApiPropertyOptional({ description: 'Hash de la contraseña (shape compañera)' })
  @ValidateIf(o => !o.password) // válido si NO viene password
  @IsString()
  @IsOptional()
  passwordHash?: string;

  @ApiProperty({ description: 'Rol del usuario (ej: admin, empleado, rrhh)' })
  @IsString()
  @IsNotEmpty()
  role: string;

  @ApiProperty({ description: 'ID del empleado asociado (UUID)' })
  @IsUUID()
  @IsNotEmpty()
  employee_id: string;

  // Campos extra que ella usa
  @ApiPropertyOptional({ description: 'Correo del usuario (único)' })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({ description: 'Activo/inactivo (default: true)' })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'Último login (timestamp ISO)' })
  @IsDateString()
  @IsOptional()
  lastLogin?: string;

  @ApiPropertyOptional({
    description: 'ID del usuario que realiza esta acción (opcional)',
    required: false,
  })
  @IsUUID()
  @IsOptional()
  actor_user_id?: string;
}
