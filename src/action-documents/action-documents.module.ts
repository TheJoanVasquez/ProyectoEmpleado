import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ActionDocument } from './entities/action-document.entity';
import { ActionDocumentsService } from './action-documents.service';

@Module({
  imports: [TypeOrmModule.forFeature([ActionDocument])],
  providers: [ActionDocumentsService],
  exports: [ActionDocumentsService],
})
export class ActionDocumentsModule {}
