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
import { CyclesSpecialitesService } from './cycles-specialites.service';
import { CreateCycleSpecialiteDto } from './dto/create-cycle-specialite.dto';
import { UpdateCycleSpecialiteDto } from './dto/update-cycle-specialite.dto';

@Controller('cycles-specialites')
@UseGuards(JwtAuthGuard)
export class CyclesSpecialitesController {
  constructor(private readonly cyclesSpecialitesService: CyclesSpecialitesService) {}

  @Get()
  findAll() {
    return this.cyclesSpecialitesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.cyclesSpecialitesService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateCycleSpecialiteDto) {
    return this.cyclesSpecialitesService.create(dto);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCycleSpecialiteDto) {
    return this.cyclesSpecialitesService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.cyclesSpecialitesService.remove(id);
  }
}
