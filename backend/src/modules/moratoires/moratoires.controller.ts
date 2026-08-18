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
import { MoratoiresService } from './moratoires.service';
import { CreateMoratoireDto } from './dto/create-moratoire.dto';
import { UpdateMoratoireDto } from './dto/update-moratoire.dto';

@Controller('moratoires')
@UseGuards(JwtAuthGuard)
export class MoratoiresController {
  constructor(private readonly moratoiresService: MoratoiresService) {}

  @Get()
  findAll() {
    return this.moratoiresService.findAll();
  }

  @Get('inscription/:inscriptionId')
  findByInscription(@Param('inscriptionId', ParseIntPipe) inscriptionId: number) {
    return this.moratoiresService.findByInscription(inscriptionId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.moratoiresService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateMoratoireDto, @CurrentUser() user: any) {
    return this.moratoiresService.create(dto, user.id);
  }

  @Put(':id/approuver')
  approuver(@Param('id', ParseIntPipe) id: number) {
    return this.moratoiresService.approuver(id);
  }

  @Put(':id/solder')
  solder(@Param('id', ParseIntPipe) id: number) {
    return this.moratoiresService.solder(id);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMoratoireDto) {
    return this.moratoiresService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.moratoiresService.remove(id);
  }
}
