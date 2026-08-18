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
import { DossiersReceptionService } from './dossiers-reception.service';
import { CreateDossierReceptionDto } from './dto/create-dossier-reception.dto';
import { UpdateDossierReceptionDto } from './dto/update-dossier-reception.dto';

@Controller('dossiers-reception')
@UseGuards(JwtAuthGuard)
export class DossiersReceptionController {
  constructor(private readonly dossiersReceptionService: DossiersReceptionService) {}

  @Get()
  findAll() {
    return this.dossiersReceptionService.findAll();
  }

  @Get('inscription/:inscriptionId')
  findByInscription(@Param('inscriptionId', ParseIntPipe) inscriptionId: number) {
    return this.dossiersReceptionService.findByInscription(inscriptionId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.dossiersReceptionService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateDossierReceptionDto, @CurrentUser() user: any) {
    return this.dossiersReceptionService.create(dto, user.id);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateDossierReceptionDto) {
    return this.dossiersReceptionService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.dossiersReceptionService.remove(id);
  }
}
