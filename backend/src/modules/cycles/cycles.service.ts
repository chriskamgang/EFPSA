import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cycle } from '../../entities';
import { CreateCycleDto } from './dto/create-cycle.dto';
import { UpdateCycleDto } from './dto/update-cycle.dto';

@Injectable()
export class CyclesService {
  constructor(
    @InjectRepository(Cycle)
    private readonly cycleRepository: Repository<Cycle>,
  ) {}

  findAll() {
    return this.cycleRepository.find();
  }

  async findOne(id: number) {
    const cycle = await this.cycleRepository.findOneBy({ id });
    if (!cycle) throw new NotFoundException(`Cycle #${id} non trouve`);
    return cycle;
  }

  create(dto: CreateCycleDto) {
    const cycle = this.cycleRepository.create(dto);
    return this.cycleRepository.save(cycle);
  }

  async update(id: number, dto: UpdateCycleDto) {
    await this.findOne(id);
    await this.cycleRepository.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.cycleRepository.delete(id);
  }
}
