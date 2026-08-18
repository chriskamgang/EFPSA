import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { EtudiantsService } from './etudiants.service';
import { CreateEtudiantDto } from './dto/create-etudiant.dto';
import { UpdateEtudiantDto } from './dto/update-etudiant.dto';

@Controller('etudiants')
@UseGuards(JwtAuthGuard)
export class EtudiantsController {
  constructor(private readonly etudiantsService: EtudiantsService) {}

  @Get()
  findAll() {
    return this.etudiantsService.findAll();
  }

  @Get('search')
  search(@Query('q') query: string) {
    return this.etudiantsService.search(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.etudiantsService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateEtudiantDto) {
    return this.etudiantsService.create(dto);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateEtudiantDto) {
    return this.etudiantsService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.etudiantsService.remove(id);
  }
}
