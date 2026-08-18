import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Region } from '../../entities';
import { CreateRegionDto } from './dto/create-region.dto';
import { UpdateRegionDto } from './dto/update-region.dto';

@Injectable()
export class RegionsService {
  constructor(
    @InjectRepository(Region)
    private readonly regionRepository: Repository<Region>,
  ) {}

  findAll() {
    return this.regionRepository.find();
  }

  async findOne(id: number) {
    const region = await this.regionRepository.findOneBy({ id });
    if (!region) throw new NotFoundException(`Region #${id} non trouvee`);
    return region;
  }

  create(dto: CreateRegionDto) {
    const region = this.regionRepository.create(dto);
    return this.regionRepository.save(region);
  }

  async update(id: number, dto: UpdateRegionDto) {
    await this.findOne(id);
    await this.regionRepository.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.regionRepository.delete(id);
  }
}
