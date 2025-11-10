import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { History } from './entities/history.entity';
import { HistoriesService } from './histories.service';
import { HistoriesController } from './histories.controller'; // opcional

@Module({
  imports: [TypeOrmModule.forFeature([History])],
  providers: [HistoriesService],
  controllers: [HistoriesController],
  exports: [HistoriesService],
})
export class HistoriesModule {}
