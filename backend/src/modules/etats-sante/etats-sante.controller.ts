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
import { EtatsSanteService } from './etats-sante.service';
import { CreateEtatSanteDto } from './dto/create-etat-sante.dto';
import { UpdateEtatSanteDto } from './dto/update-etat-sante.dto';

@Controller('etats-sante')
@UseGuards(JwtAuthGuard)
export class EtatsSanteController {
  constructor(private readonly etatsSanteService: EtatsSanteService) {}

  @Get()
  findAll() {
    return this.etatsSanteService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.etatsSanteService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateEtatSanteDto) {
    return this.etatsSanteService.create(dto);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateEtatSanteDto) {
    return this.etatsSanteService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.etatsSanteService.remove(id);
  }
}
