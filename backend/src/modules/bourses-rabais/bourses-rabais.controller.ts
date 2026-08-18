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
import { BourseRabaisService } from './bourses-rabais.service';
import { CreateBourseRabaisDto } from './dto/create-bourse-rabais.dto';
import { UpdateBourseRabaisDto } from './dto/update-bourse-rabais.dto';

@Controller('bourses-rabais')
@UseGuards(JwtAuthGuard)
export class BourseRabaisController {
  constructor(private readonly bourseRabaisService: BourseRabaisService) {}

  @Get()
  findAll() {
    return this.bourseRabaisService.findAll();
  }

  @Get('inscription/:inscriptionId')
  findByInscription(@Param('inscriptionId', ParseIntPipe) inscriptionId: number) {
    return this.bourseRabaisService.findByInscription(inscriptionId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.bourseRabaisService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateBourseRabaisDto, @CurrentUser() user: any) {
    return this.bourseRabaisService.create(dto, user.id);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBourseRabaisDto) {
    return this.bourseRabaisService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.bourseRabaisService.remove(id);
  }
}
