import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppLogger } from './common/logger/logger.service';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  // Creamos la app con bufferLogs habilitado para usar el logger Winston
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  // === Logger Global (Winston + AppLogger) ===
  const logger = app.get(AppLogger);
  app.useLogger(logger);

  // === Pipes de validación global ===
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Solo permite campos definidos en DTO
      forbidNonWhitelisted: true, // Rechaza campos extra no definidos
      transform: true, // Transforma los tipos (string → number, etc.)
    }),
  );

  // === Filtro global de excepciones ===
  app.useGlobalFilters(new HttpExceptionFilter());

  // === Configuración Swagger ===
  const config = new DocumentBuilder()
    .setTitle('API ERP - Gestión RRHH Empleados')
    .setDescription(
      'Documentación de la API para gestión de empleados, usuarios, logs y acciones',
    )
    .setVersion('1.0')
    .addTag('API')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document); // Disponible en http://localhost:3000/api

  // === Inicialización del servidor ===
  await app.listen(3000);
  logger.log('🚀 Servidor corriendo en http://localhost:3000', 'Bootstrap');
  logger.log('📘 Swagger disponible en http://localhost:3000/api', 'Bootstrap');
}

bootstrap();
