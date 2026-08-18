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
import { TypesPaiementService } from './types-paiement.service';
import { CreateTypePaiementDto } from './dto/create-type-paiement.dto';
import { UpdateTypePaiementDto } from './dto/update-type-paiement.dto';

@Controller('types-paiement')
@UseGuards(JwtAuthGuard)
export class TypesPaiementController {
  constructor(private readonly typesPaiementService: TypesPaiementService) {}

  @Get()
  findAll() {
    return this.typesPaiementService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.typesPaiementService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateTypePaiementDto) {
    return this.typesPaiementService.create(dto);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTypePaiementDto) {
    return this.typesPaiementService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.typesPaiementService.remove(id);
  }
}
