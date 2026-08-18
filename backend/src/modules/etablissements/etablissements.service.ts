import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Etablissement } from '../../entities';
import { CreateEtablissementDto } from './dto/create-etablissement.dto';
import { UpdateEtablissementDto } from './dto/update-etablissement.dto';

@Injectable()
export class EtablissementsService {
  constructor(
    @InjectRepository(Etablissement)
    private readonly etablissementRepository: Repository<Etablissement>,
  ) {}

  findAll() {
    return this.etablissementRepository.find();
  }

  async findOne(id: number) {
    const etablissement = await this.etablissementRepository.findOneBy({ id });
    if (!etablissement) throw new NotFoundException(`Etablissement #${id} non trouve`);
    return etablissement;
  }

  create(dto: CreateEtablissementDto) {
    const etablissement = this.etablissementRepository.create(dto);
    return this.etablissementRepository.save(etablissement);
  }

  async update(id: number, dto: UpdateEtablissementDto) {
    await this.findOne(id);
    await this.etablissementRepository.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.etablissementRepository.delete(id);
  }
}
