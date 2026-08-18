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
import { FilieresService } from './filieres.service';
import { CreateFiliereDto } from './dto/create-filiere.dto';
import { UpdateFiliereDto } from './dto/update-filiere.dto';

@Controller('filieres')
@UseGuards(JwtAuthGuard)
export class FilieresController {
  constructor(private readonly filieresService: FilieresService) {}

  @Get()
  findAll() {
    return this.filieresService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.filieresService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateFiliereDto) {
    return this.filieresService.create(dto);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateFiliereDto) {
    return this.filieresService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.filieresService.remove(id);
  }
}
