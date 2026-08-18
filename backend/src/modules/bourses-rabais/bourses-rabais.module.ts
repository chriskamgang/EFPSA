import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BourseRabais } from '../../entities';
import { BourseRabaisController } from './bourses-rabais.controller';
import { BourseRabaisService } from './bourses-rabais.service';

@Module({
  imports: [TypeOrmModule.forFeature([BourseRabais])],
  controllers: [BourseRabaisController],
  providers: [BourseRabaisService],
  exports: [BourseRabaisService],
})
export class BourseRabaisModule {}
