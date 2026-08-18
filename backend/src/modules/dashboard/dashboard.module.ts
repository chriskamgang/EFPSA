import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Etudiant, Inscription, Paiement } from '../../entities';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';

@Module({
  imports: [TypeOrmModule.forFeature([Etudiant, Inscription, Paiement])],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
