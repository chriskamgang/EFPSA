import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EtatSante } from '../../entities';
import { EtatsSanteController } from './etats-sante.controller';
import { EtatsSanteService } from './etats-sante.service';

@Module({
  imports: [TypeOrmModule.forFeature([EtatSante])],
  controllers: [EtatsSanteController],
  providers: [EtatsSanteService],
  exports: [EtatsSanteService],
})
export class EtatsSanteModule {}
