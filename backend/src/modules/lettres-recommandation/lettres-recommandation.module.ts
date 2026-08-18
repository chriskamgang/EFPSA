import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LettreRecommandation } from '../../entities';
import { LettresRecommandationController } from './lettres-recommandation.controller';
import { LettresRecommandationService } from './lettres-recommandation.service';

@Module({
  imports: [TypeOrmModule.forFeature([LettreRecommandation])],
  controllers: [LettresRecommandationController],
  providers: [LettresRecommandationService],
  exports: [LettresRecommandationService],
})
export class LettresRecommandationModule {}
