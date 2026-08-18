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
import { BanquesService } from './banques.service';
import { CreateBanqueDto } from './dto/create-banque.dto';
import { UpdateBanqueDto } from './dto/update-banque.dto';

@Controller('banques')
@UseGuards(JwtAuthGuard)
export class BanquesController {
  constructor(private readonly banquesService: BanquesService) {}

  @Get()
  findAll() {
    return this.banquesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.banquesService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateBanqueDto) {
    return this.banquesService.create(dto);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBanqueDto) {
    return this.banquesService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.banquesService.remove(id);
  }
}
