import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { AnneesAcademiquesService } from './annees-academiques.service';
import { CreateAnneeAcademiqueDto } from './dto/create-annee-academique.dto';
import { UpdateAnneeAcademiqueDto } from './dto/update-annee-academique.dto';

@Controller('annees-academiques')
@UseGuards(JwtAuthGuard)
export class AnneesAcademiquesController {
  constructor(private readonly anneesAcademiquesService: AnneesAcademiquesService) {}

  @Get()
  findAll() {
    return this.anneesAcademiquesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.anneesAcademiquesService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateAnneeAcademiqueDto) {
    return this.anneesAcademiquesService.create(dto);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateAnneeAcademiqueDto) {
    return this.anneesAcademiquesService.update(id, dto);
  }

  @Patch(':id/activer')
  activer(@Param('id', ParseIntPipe) id: number) {
    return this.anneesAcademiquesService.activer(id);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.anneesAcademiquesService.remove(id);
  }
}
