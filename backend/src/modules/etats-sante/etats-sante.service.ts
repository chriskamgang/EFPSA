import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EtatSante } from '../../entities';
import { CreateEtatSanteDto } from './dto/create-etat-sante.dto';
import { UpdateEtatSanteDto } from './dto/update-etat-sante.dto';

@Injectable()
export class EtatsSanteService {
  constructor(
    @InjectRepository(EtatSante)
    private readonly etatSanteRepository: Repository<EtatSante>,
  ) {}

  findAll() {
    return this.etatSanteRepository.find();
  }

  async findOne(id: number) {
    const etatSante = await this.etatSanteRepository.findOneBy({ id });
    if (!etatSante) throw new NotFoundException(`EtatSante #${id} non trouve`);
    return etatSante;
  }

  create(dto: CreateEtatSanteDto) {
    const etatSante = this.etatSanteRepository.create(dto);
    return this.etatSanteRepository.save(etatSante);
  }

  async update(id: number, dto: UpdateEtatSanteDto) {
    await this.findOne(id);
    await this.etatSanteRepository.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.etatSanteRepository.delete(id);
  }
}
