import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Action } from './entities/action.entity';
import { ActionsService } from './actions.service';
import { ActionsController } from './actions.controller';
import { HistoriesModule } from '../histories/histories.module';
import { LogsModule } from '../logs/logs.module';
import { ActionDocumentsModule } from '../action-documents/action-documents.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Action]),
    HistoriesModule,
    LogsModule,
    ActionDocumentsModule,
  ],
  controllers: [ActionsController],
  providers: [ActionsService],
  exports: [ActionsService],
})
export class ActionsModule {}
