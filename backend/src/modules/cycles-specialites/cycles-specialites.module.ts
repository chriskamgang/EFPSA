import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CycleSpecialite } from '../../entities';
import { CyclesSpecialitesController } from './cycles-specialites.controller';
import { CyclesSpecialitesService } from './cycles-specialites.service';

@Module({
  imports: [TypeOrmModule.forFeature([CycleSpecialite])],
  controllers: [CyclesSpecialitesController],
  providers: [CyclesSpecialitesService],
  exports: [CyclesSpecialitesService],
})
export class CyclesSpecialitesModule {}
