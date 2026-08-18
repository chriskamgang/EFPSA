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
import { MotifsRabaisService } from './motifs-rabais.service';
import { CreateMotifRabaisDto } from './dto/create-motif-rabais.dto';
import { UpdateMotifRabaisDto } from './dto/update-motif-rabais.dto';

@Controller('motifs-rabais')
@UseGuards(JwtAuthGuard)
export class MotifsRabaisController {
  constructor(private readonly motifsRabaisService: MotifsRabaisService) {}

  @Get()
  findAll() {
    return this.motifsRabaisService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.motifsRabaisService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateMotifRabaisDto) {
    return this.motifsRabaisService.create(dto);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMotifRabaisDto) {
    return this.motifsRabaisService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.motifsRabaisService.remove(id);
  }
}
