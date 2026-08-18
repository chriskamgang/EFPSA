import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaiementMoratoire, Moratoire } from '../../entities';
import { PaiementsMoratoireController } from './paiements-moratoire.controller';
import { PaiementsMoratoireService } from './paiements-moratoire.service';

@Module({
  imports: [TypeOrmModule.forFeature([PaiementMoratoire, Moratoire])],
  controllers: [PaiementsMoratoireController],
  providers: [PaiementsMoratoireService],
  exports: [PaiementsMoratoireService],
})
export class PaiementsMoratoireModule {}
