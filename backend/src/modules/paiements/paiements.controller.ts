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
import { PaiementsService } from './paiements.service';
import { CreatePaiementDto } from './dto/create-paiement.dto';
import { UpdatePaiementDto } from './dto/update-paiement.dto';

@Controller('paiements')
@UseGuards(JwtAuthGuard)
export class PaiementsController {
  constructor(private readonly paiementsService: PaiementsService) {}

  @Get()
  findAll() {
    return this.paiementsService.findAll();
  }

  @Get('inscription/:inscriptionId')
  findByInscription(@Param('inscriptionId', ParseIntPipe) inscriptionId: number) {
    return this.paiementsService.findByInscription(inscriptionId);
  }

  @Get('date/:date')
  findByDate(@Param('date') date: string) {
    return this.paiementsService.findByDate(date);
  }

  @Get(':id/receipt')
  generateReceipt(@Param('id', ParseIntPipe) id: number) {
    return this.paiementsService.generateReceipt(id);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.paiementsService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreatePaiementDto, @CurrentUser() user: any) {
    return this.paiementsService.create(dto, user.id);
  }

  @Put(':id/valider')
  valider(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    return this.paiementsService.valider(id, user.id);
  }

  @Put(':id/invalider')
  invalider(@Param('id', ParseIntPipe) id: number) {
    return this.paiementsService.invalider(id);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePaiementDto) {
    return this.paiementsService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.paiementsService.remove(id);
  }
}
