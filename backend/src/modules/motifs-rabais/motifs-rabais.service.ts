import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MotifRabais } from '../../entities';
import { CreateMotifRabaisDto } from './dto/create-motif-rabais.dto';
import { UpdateMotifRabaisDto } from './dto/update-motif-rabais.dto';

@Injectable()
export class MotifsRabaisService {
  constructor(
    @InjectRepository(MotifRabais)
    private readonly motifRabaisRepository: Repository<MotifRabais>,
  ) {}

  findAll() {
    return this.motifRabaisRepository.find();
  }

  async findOne(id: number) {
    const motifRabais = await this.motifRabaisRepository.findOneBy({ id });
    if (!motifRabais) throw new NotFoundException(`MotifRabais #${id} non trouve`);
    return motifRabais;
  }

  create(dto: CreateMotifRabaisDto) {
    const motifRabais = this.motifRabaisRepository.create(dto);
    return this.motifRabaisRepository.save(motifRabais);
  }

  async update(id: number, dto: UpdateMotifRabaisDto) {
    await this.findOne(id);
    await this.motifRabaisRepository.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.motifRabaisRepository.delete(id);
  }
}
