import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ActionsService } from './actions.service';
import { CreateActionDto } from './dto/create-action.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';

@ApiTags('Acciones')
@Controller('actions')
export class ActionsController {
  constructor(private readonly service: ActionsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear una nueva acción' })
  @ApiResponse({
    status: 201,
    description: 'Acción creada correctamente',
  })
  create(@Body() dto: CreateActionDto) {
    return this.service.create(dto);
  }
}
