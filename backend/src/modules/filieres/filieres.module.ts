import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Filiere } from '../../entities';
import { FilieresController } from './filieres.controller';
import { FilieresService } from './filieres.service';

@Module({
  imports: [TypeOrmModule.forFeature([Filiere])],
  controllers: [FilieresController],
  providers: [FilieresService],
  exports: [FilieresService],
})
export class FilieresModule {}
