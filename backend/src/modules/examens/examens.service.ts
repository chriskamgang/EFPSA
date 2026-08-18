import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Examen } from '../../entities';
import { CreateExamenDto } from './dto/create-examen.dto';
import { UpdateExamenDto } from './dto/update-examen.dto';

@Injectable()
export class ExamensService {
  constructor(
    @InjectRepository(Examen)
    private readonly examenRepository: Repository<Examen>,
  ) {}

  findAll() {
    return this.examenRepository.find();
  }

  async findOne(id: number) {
    const examen = await this.examenRepository.findOneBy({ id });
    if (!examen) throw new NotFoundException(`Examen #${id} non trouve`);
    return examen;
  }

  create(dto: CreateExamenDto) {
    const examen = this.examenRepository.create(dto);
    return this.examenRepository.save(examen);
  }

  async update(id: number, dto: UpdateExamenDto) {
    await this.findOne(id);
    await this.examenRepository.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.examenRepository.delete(id);
  }
}
