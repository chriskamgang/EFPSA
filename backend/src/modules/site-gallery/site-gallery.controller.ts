import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { SiteGalleryService } from './site-gallery.service';

const imageStorage = diskStorage({
  destination: './uploads',
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `gallery-${uniqueSuffix}${extname(file.originalname)}`);
  },
});

const imageFilter = (_req, file, cb) => {
  if (!file.mimetype.match(/\/(jpg|jpeg|png|gif|svg\+xml)$/)) {
    cb(new Error('Seuls les fichiers image sont acceptes'), false);
  } else {
    cb(null, true);
  }
};

@Controller('site-gallery')
export class SiteGalleryController {
  constructor(private readonly siteGalleryService: SiteGalleryService) {}

  @Get()
  findAllActive() {
    return this.siteGalleryService.findAllActive();
  }

  @Get('all')
  @UseGuards(JwtAuthGuard)
  findAll() {
    return this.siteGalleryService.findAll();
  }

  @Get('categorie/:categorie')
  findByCategorie(@Param('categorie') categorie: string) {
    return this.siteGalleryService.findByCategorie(categorie);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.siteGalleryService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor('image', {
      storage: imageStorage,
      fileFilter: imageFilter,
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  create(@Body() dto: any, @UploadedFile() file?: Express.Multer.File) {
    if (file) {
      dto.imageUrl = `/uploads/${file.filename}`;
    }
    return this.siteGalleryService.create(dto);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: any) {
    return this.siteGalleryService.update(id, dto);
  }

  @Post(':id/image')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor('image', {
      storage: imageStorage,
      fileFilter: imageFilter,
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async uploadImage(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const imageUrl = `/uploads/${file.filename}`;
    await this.siteGalleryService.update(id, { imageUrl } as any);
    return { imageUrl };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.siteGalleryService.remove(id);
  }
}
