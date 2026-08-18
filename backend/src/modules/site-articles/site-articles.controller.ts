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
import { SiteArticlesService } from './site-articles.service';

const imageStorage = diskStorage({
  destination: './uploads',
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `article-${uniqueSuffix}${extname(file.originalname)}`);
  },
});

const imageFilter = (_req, file, cb) => {
  if (!file.mimetype.match(/\/(jpg|jpeg|png|gif|svg\+xml)$/)) {
    cb(new Error('Seuls les fichiers image sont acceptes'), false);
  } else {
    cb(null, true);
  }
};

@Controller('site-articles')
export class SiteArticlesController {
  constructor(private readonly siteArticlesService: SiteArticlesService) {}

  @Get()
  findAllPublished() {
    return this.siteArticlesService.findAllPublished();
  }

  @Get('all')
  @UseGuards(JwtAuthGuard)
  findAll() {
    return this.siteArticlesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.siteArticlesService.findOne(id);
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
    return this.siteArticlesService.create(dto);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor('image', {
      storage: imageStorage,
      fileFilter: imageFilter,
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: any,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (file) {
      dto.imageUrl = `/uploads/${file.filename}`;
    }
    return this.siteArticlesService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.siteArticlesService.remove(id);
  }
}
