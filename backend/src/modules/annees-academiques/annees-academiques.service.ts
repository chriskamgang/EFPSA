import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AnneeAcademique } from '../../entities';
import { CreateAnneeAcademiqueDto } from './dto/create-annee-academique.dto';
import { UpdateAnneeAcademiqueDto } from './dto/update-annee-academique.dto';

@Injectable()
export class AnneesAcademiquesService {
  constructor(
    @InjectRepository(AnneeAcademique)
    private readonly anneeAcademiqueRepository: Repository<AnneeAcademique>,
  ) {}

  findAll() {
    return this.anneeAcademiqueRepository.find();
  }

  async findOne(id: number) {
    const annee = await this.anneeAcademiqueRepository.findOneBy({ id });
    if (!annee) throw new NotFoundException(`AnneeAcademique #${id} non trouvee`);
    return annee;
  }

  create(dto: CreateAnneeAcademiqueDto) {
    const annee = this.anneeAcademiqueRepository.create(dto);
    return this.anneeAcademiqueRepository.save(annee);
  }

  async update(id: number, dto: UpdateAnneeAcademiqueDto) {
    await this.findOne(id);
    await this.anneeAcademiqueRepository.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.anneeAcademiqueRepository.delete(id);
  }

  async activer(id: number) {
    await this.findOne(id);
    await this.anneeAcademiqueRepository.update({}, { estActive: false });
    await this.anneeAcademiqueRepository.update(id, { estActive: true });
    return this.findOne(id);
  }
}
