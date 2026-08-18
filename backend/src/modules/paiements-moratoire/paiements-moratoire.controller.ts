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
import { PaiementsMoratoireService } from './paiements-moratoire.service';
import { CreatePaiementMoratoireDto } from './dto/create-paiement-moratoire.dto';
import { UpdatePaiementMoratoireDto } from './dto/update-paiement-moratoire.dto';

@Controller('paiements-moratoire')
@UseGuards(JwtAuthGuard)
export class PaiementsMoratoireController {
  constructor(private readonly paiementsMoratoireService: PaiementsMoratoireService) {}

  @Get()
  findAll() {
    return this.paiementsMoratoireService.findAll();
  }

  @Get('moratoire/:moratoireId')
  findByMoratoire(@Param('moratoireId', ParseIntPipe) moratoireId: number) {
    return this.paiementsMoratoireService.findByMoratoire(moratoireId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.paiementsMoratoireService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreatePaiementMoratoireDto, @CurrentUser() user: any) {
    return this.paiementsMoratoireService.create(dto, user.id);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePaiementMoratoireDto) {
    return this.paiementsMoratoireService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.paiementsMoratoireService.remove(id);
  }
}
