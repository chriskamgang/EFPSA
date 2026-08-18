import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SiteTeamMember } from '../../entities';
import { SiteTeamController } from './site-team.controller';
import { SiteTeamService } from './site-team.service';

@Module({
  imports: [TypeOrmModule.forFeature([SiteTeamMember])],
  controllers: [SiteTeamController],
  providers: [SiteTeamService],
  exports: [SiteTeamService],
})
export class SiteTeamModule {}
