import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Specialite } from '../../entities';
import { SpecialitesController } from './specialites.controller';
import { SpecialitesService } from './specialites.service';

@Module({
  imports: [TypeOrmModule.forFeature([Specialite])],
  controllers: [SpecialitesController],
  providers: [SpecialitesService],
  exports: [SpecialitesService],
})
export class SpecialitesModule {}
