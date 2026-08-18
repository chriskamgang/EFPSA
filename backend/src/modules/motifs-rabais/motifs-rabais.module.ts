import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MotifRabais } from '../../entities';
import { MotifsRabaisController } from './motifs-rabais.controller';
import { MotifsRabaisService } from './motifs-rabais.service';

@Module({
  imports: [TypeOrmModule.forFeature([MotifRabais])],
  controllers: [MotifsRabaisController],
  providers: [MotifsRabaisService],
  exports: [MotifsRabaisService],
})
export class MotifsRabaisModule {}
