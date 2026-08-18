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
import { SiteTeamService } from './site-team.service';

const photoStorage = diskStorage({
  destination: './uploads',
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `team-${uniqueSuffix}${extname(file.originalname)}`);
  },
});

const imageFilter = (_req, file, cb) => {
  if (!file.mimetype.match(/\/(jpg|jpeg|png|gif|svg\+xml)$/)) {
    cb(new Error('Seuls les fichiers image sont acceptes'), false);
  } else {
    cb(null, true);
  }
};

@Controller('site-team')
export class SiteTeamController {
  constructor(private readonly siteTeamService: SiteTeamService) {}

  @Get()
  findAllActive() {
    return this.siteTeamService.findAllActive();
  }

  @Get('all')
  @UseGuards(JwtAuthGuard)
  findAll() {
    return this.siteTeamService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.siteTeamService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() dto: any) {
    return this.siteTeamService.create(dto);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: any) {
    return this.siteTeamService.update(id, dto);
  }

  @Post(':id/photo')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: photoStorage,
      fileFilter: imageFilter,
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async uploadPhoto(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const photoUrl = `/uploads/${file.filename}`;
    await this.siteTeamService.update(id, { photoUrl } as any);
    return { photoUrl };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.siteTeamService.remove(id);
  }
}
