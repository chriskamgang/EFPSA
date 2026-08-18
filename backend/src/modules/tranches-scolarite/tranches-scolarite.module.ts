import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TrancheScolarite } from '../../entities';
import { TranchesScolariteController } from './tranches-scolarite.controller';
import { TranchesScolariteService } from './tranches-scolarite.service';

@Module({
  imports: [TypeOrmModule.forFeature([TrancheScolarite])],
  controllers: [TranchesScolariteController],
  providers: [TranchesScolariteService],
  exports: [TranchesScolariteService],
})
export class TranchesScolariteModule {}
