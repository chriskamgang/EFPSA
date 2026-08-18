import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Filiere } from '../../entities';
import { CreateFiliereDto } from './dto/create-filiere.dto';
import { UpdateFiliereDto } from './dto/update-filiere.dto';

@Injectable()
export class FilieresService {
  constructor(
    @InjectRepository(Filiere)
    private readonly filiereRepository: Repository<Filiere>,
  ) {}

  findAll() {
    return this.filiereRepository.find();
  }

  async findOne(id: number) {
    const filiere = await this.filiereRepository.findOneBy({ id });
    if (!filiere) throw new NotFoundException(`Filiere #${id} non trouvee`);
    return filiere;
  }

  create(dto: CreateFiliereDto) {
    const filiere = this.filiereRepository.create(dto);
    return this.filiereRepository.save(filiere);
  }

  async update(id: number, dto: UpdateFiliereDto) {
    await this.findOne(id);
    await this.filiereRepository.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.filiereRepository.delete(id);
  }
}
