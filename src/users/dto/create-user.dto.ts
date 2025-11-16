// users/dto/create-user.dto.ts
import { IsNotEmpty, IsString, IsUUID, IsOptional, IsEmail, IsBoolean, ValidateIf, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({ description: 'Nombre de usuario para acceder al sistema' })
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiPropertyOptional({ description: 'Contraseña del usuario (tu shape)' })
  @ValidateIf(o => !o.passwordHash) // válido si NO viene passwordHash
  @IsString()
  @IsOptional()
  password?: string;

 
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
