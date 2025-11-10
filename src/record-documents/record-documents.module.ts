import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RecordDocument } from './entities/record-document.entity';
import { RecordDocumentsService } from './record-documents.service';

@Module({
  imports: [TypeOrmModule.forFeature([RecordDocument])],
  providers: [RecordDocumentsService],
  exports: [RecordDocumentsService],
})
export class RecordDocumentsModule {}
