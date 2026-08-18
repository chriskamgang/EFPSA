import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Banque } from '../../entities';
import { BanquesController } from './banques.controller';
import { BanquesService } from './banques.service';

@Module({
  imports: [TypeOrmModule.forFeature([Banque])],
  controllers: [BanquesController],
  providers: [BanquesService],
  exports: [BanquesService],
})
export class BanquesModule {}
