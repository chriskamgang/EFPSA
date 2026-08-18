import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SiteGallery } from '../../entities';
import { SiteGalleryController } from './site-gallery.controller';
import { SiteGalleryService } from './site-gallery.service';

@Module({
  imports: [TypeOrmModule.forFeature([SiteGallery])],
  controllers: [SiteGalleryController],
  providers: [SiteGalleryService],
  exports: [SiteGalleryService],
})
export class SiteGalleryModule {}
