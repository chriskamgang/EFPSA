import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SiteArticle } from '../../entities';
import { SiteArticlesController } from './site-articles.controller';
import { SiteArticlesService } from './site-articles.service';

@Module({
  imports: [TypeOrmModule.forFeature([SiteArticle])],
  controllers: [SiteArticlesController],
  providers: [SiteArticlesService],
  exports: [SiteArticlesService],
})
export class SiteArticlesModule {}
