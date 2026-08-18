import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { TranchesScolariteService } from './tranches-scolarite.service';
import { CreateTrancheScolariteDto } from './dto/create-tranche-scolarite.dto';
import { UpdateTrancheScolariteDto } from './dto/update-tranche-scolarite.dto';

@Controller('tranches-scolarite')
@UseGuards(JwtAuthGuard)
export class TranchesScolariteController {
  constructor(private readonly tranchesScolariteService: TranchesScolariteService) {}

  @Get()
  findAll() {
    return this.tranchesScolariteService.findAll();
  }

  @Get('filter')
  filter(
    @Query('specialiteId') specialiteId?: string,
    @Query('niveau') niveau?: string,
    @Query('periode') periode?: string,
  ) {
    return this.tranchesScolariteService.filter(
      specialiteId ? +specialiteId : undefined,
      niveau ? +niveau : undefined,
      periode,
    );
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.tranchesScolariteService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateTrancheScolariteDto) {
    return this.tranchesScolariteService.create(dto);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTrancheScolariteDto) {
    return this.tranchesScolariteService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.tranchesScolariteService.remove(id);
  }
}
