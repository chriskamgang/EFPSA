import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Examen } from '../../entities';
import { ExamensController } from './examens.controller';
import { ExamensService } from './examens.service';

@Module({
  imports: [TypeOrmModule.forFeature([Examen])],
  controllers: [ExamensController],
  providers: [ExamensService],
  exports: [ExamensService],
})
export class ExamensModule {}
