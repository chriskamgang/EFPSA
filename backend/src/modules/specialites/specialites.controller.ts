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
import { SpecialitesService } from './specialites.service';
import { CreateSpecialiteDto } from './dto/create-specialite.dto';
import { UpdateSpecialiteDto } from './dto/update-specialite.dto';

@Controller('specialites')
@UseGuards(JwtAuthGuard)
export class SpecialitesController {
  constructor(private readonly specialitesService: SpecialitesService) {}

  @Get()
  findAll() {
    return this.specialitesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.specialitesService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateSpecialiteDto) {
    return this.specialitesService.create(dto);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateSpecialiteDto) {
    return this.specialitesService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.specialitesService.remove(id);
  }
}
