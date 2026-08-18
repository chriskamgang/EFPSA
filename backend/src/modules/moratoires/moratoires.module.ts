import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Moratoire } from '../../entities';
import { MoratoiresController } from './moratoires.controller';
import { MoratoiresService } from './moratoires.service';

@Module({
  imports: [TypeOrmModule.forFeature([Moratoire])],
  controllers: [MoratoiresController],
  providers: [MoratoiresService],
  exports: [MoratoiresService],
})
export class MoratoiresModule {}
