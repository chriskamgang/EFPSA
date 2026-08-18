import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CycleSpecialite } from '../../entities';
import { CreateCycleSpecialiteDto } from './dto/create-cycle-specialite.dto';
import { UpdateCycleSpecialiteDto } from './dto/update-cycle-specialite.dto';

@Injectable()
export class CyclesSpecialitesService {
  constructor(
    @InjectRepository(CycleSpecialite)
    private readonly cycleSpecialiteRepository: Repository<CycleSpecialite>,
  ) {}

  findAll() {
    return this.cycleSpecialiteRepository.find({
      relations: { specialite: true, cycle: true },
    });
  }

  async findOne(id: number) {
    const cs = await this.cycleSpecialiteRepository.findOne({
      where: { id },
      relations: { specialite: true, cycle: true },
    });
    if (!cs) throw new NotFoundException(`CycleSpecialite #${id} non trouve`);
    return cs;
  }

  create(dto: CreateCycleSpecialiteDto) {
    const cs = this.cycleSpecialiteRepository.create({
      niveau: dto.niveau,
      specialite: { id: dto.specialiteId },
      cycle: { id: dto.cycleId },
    });
    return this.cycleSpecialiteRepository.save(cs);
  }

  async update(id: number, dto: UpdateCycleSpecialiteDto) {
    await this.findOne(id);
    const updateData: any = { ...dto };
    if (dto.specialiteId) {
      updateData.specialite = { id: dto.specialiteId };
      delete updateData.specialiteId;
    }
    if (dto.cycleId) {
      updateData.cycle = { id: dto.cycleId };
      delete updateData.cycleId;
    }
    await this.cycleSpecialiteRepository.update(id, updateData);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.cycleSpecialiteRepository.delete(id);
  }
}
