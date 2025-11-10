// users/users.controller.ts
import {
  Controller, Post, Get, Param, Put, Delete, Body, Query, HttpCode, HttpStatus,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';

@ApiTags('Usuarios')
@Controller('users')
export class UsersController {
  constructor(private readonly service: UsersService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear un nuevo usuario' })
  @ApiResponse({ status: 201, description: 'Usuario creado correctamente' })
  async create(@Body() dto: CreateUserDto) {
    // 🔁 Normaliza: si viene passwordHash (de tu compañera), lo mapeas a tu "password"
    const normalized = {
      ...dto,
      password: dto.password ?? dto.passwordHash, // prioridad a tu password si existe
    };

    // Opcional: normaliza fechas
    if (normalized['lastLogin'] && typeof normalized['lastLogin'] === 'string') {
      // Si decides almacenar en una columna futura, convertirías a Date aquí
      // normalized['lastLogin'] = new Date(normalized['lastLogin']);
    }

    // Llama a tu servicio con tu shape
    return this.service.create(normalized as any);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos los usuarios' })
  @ApiResponse({ status: 200, description: 'Lista de usuarios' })
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar un usuario por ID' })
  @ApiParam({ name: 'id', description: 'ID del usuario' })
  @ApiResponse({ status: 200, description: 'Usuario encontrado' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar un usuario por ID' })
  @ApiParam({ name: 'id', description: 'ID del usuario' })
  @ApiResponse({ status: 200, description: 'Usuario actualizado correctamente' })
  async update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    const normalized = {
      ...dto,
      password: dto.password ?? dto.passwordHash,
    };
    return this.service.update(id, normalized as any);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un usuario por ID' })
  @ApiParam({ name: 'id', description: 'ID del usuario a eliminar' })
  @ApiQuery({
    name: 'actor_user_id',
    required: false,
    description: 'ID del usuario que ejecuta la eliminación',
  })
  remove(@Param('id') id: string, @Query('actor_user_id') actor_user_id?: string) {
    return this.service.remove(id, actor_user_id);
  }
}

