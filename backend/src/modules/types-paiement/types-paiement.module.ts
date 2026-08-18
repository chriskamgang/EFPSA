import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypePaiement } from '../../entities';
import { TypesPaiementController } from './types-paiement.controller';
import { TypesPaiementService } from './types-paiement.service';

@Module({
  imports: [TypeOrmModule.forFeature([TypePaiement])],
  controllers: [TypesPaiementController],
  providers: [TypesPaiementService],
  exports: [TypesPaiementService],
})
export class TypesPaiementModule {}
