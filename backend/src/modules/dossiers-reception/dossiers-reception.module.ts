import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DossierReception } from '../../entities';
import { DossiersReceptionController } from './dossiers-reception.controller';
import { DossiersReceptionService } from './dossiers-reception.service';

@Module({
  imports: [TypeOrmModule.forFeature([DossierReception])],
  controllers: [DossiersReceptionController],
  providers: [DossiersReceptionService],
  exports: [DossiersReceptionService],
})
export class DossiersReceptionModule {}
