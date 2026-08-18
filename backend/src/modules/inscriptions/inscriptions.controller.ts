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
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { InscriptionsService } from './inscriptions.service';
import { CreateInscriptionDto } from './dto/create-inscription.dto';
import { UpdateInscriptionDto } from './dto/update-inscription.dto';

@Controller('inscriptions')
@UseGuards(JwtAuthGuard)
export class InscriptionsController {
  constructor(private readonly inscriptionsService: InscriptionsService) {}

  @Get()
  findAll() {
    return this.inscriptionsService.findAll();
  }

  @Get('annee/:anneeId')
  findByAnneeAcademique(@Param('anneeId', ParseIntPipe) anneeId: number) {
    return this.inscriptionsService.findByAnneeAcademique(anneeId);
  }

  @Get('etudiant/:etudiantId')
  findByEtudiant(@Param('etudiantId', ParseIntPipe) etudiantId: number) {
    return this.inscriptionsService.findByEtudiant(etudiantId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.inscriptionsService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateInscriptionDto, @CurrentUser() user: any) {
    return this.inscriptionsService.create(dto, user.id);
  }

  @Get(':id/recu')
  async getRecu(@Param('id', ParseIntPipe) id: number, @Res() res: Response) {
    const data = await this.inscriptionsService.getRecuData(id);
    res.setHeader('Content-Type', 'application/json');
    res.json(data);
  }

  @Post('changement-specialite')
  changementSpecialite(@Body() dto: any, @CurrentUser() user: any) {
    return this.inscriptionsService.changementSpecialite(dto, user.id);
  }

  @Put(':id/validate')
  validate(@Param('id', ParseIntPipe) id: number, @Body() dto: any, @CurrentUser() user: any) {
    return this.inscriptionsService.validate(id, dto, user.id);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateInscriptionDto) {
    return this.inscriptionsService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.inscriptionsService.remove(id);
  }
}
