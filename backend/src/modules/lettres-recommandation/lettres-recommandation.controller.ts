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
} from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { LettresRecommandationService } from './lettres-recommandation.service';
import { CreateLettreRecommandationDto } from './dto/create-lettre-recommandation.dto';
import { UpdateLettreRecommandationDto } from './dto/update-lettre-recommandation.dto';

@Controller('lettres-recommandation')
@UseGuards(JwtAuthGuard)
export class LettresRecommandationController {
  constructor(private readonly lettresRecommandationService: LettresRecommandationService) {}

  @Get()
  findAll() {
    return this.lettresRecommandationService.findAll();
  }

  @Get('inscription/:inscriptionId')
  findByInscription(@Param('inscriptionId', ParseIntPipe) inscriptionId: number) {
    return this.lettresRecommandationService.findByInscription(inscriptionId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.lettresRecommandationService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateLettreRecommandationDto, @CurrentUser() user: any) {
    return this.lettresRecommandationService.create(dto, user.id);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateLettreRecommandationDto) {
    return this.lettresRecommandationService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.lettresRecommandationService.remove(id);
  }
}
