import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Specialite } from '../../entities';
import { CreateSpecialiteDto } from './dto/create-specialite.dto';
import { UpdateSpecialiteDto } from './dto/update-specialite.dto';

@Injectable()
export class SpecialitesService {
  constructor(
    @InjectRepository(Specialite)
    private readonly specialiteRepository: Repository<Specialite>,
  ) {}

  findAll() {
    return this.specialiteRepository.find({
      relations: { filiere: true, etablissement: true, anneeAcademique: true },
    });
  }

  async findOne(id: number) {
    const specialite = await this.specialiteRepository.findOne({
      where: { id },
      relations: { filiere: true, etablissement: true, anneeAcademique: true },
    });
    if (!specialite) throw new NotFoundException(`Specialite #${id} non trouvee`);
    return specialite;
  }

  create(dto: CreateSpecialiteDto) {
    const specialite = this.specialiteRepository.create({
      code: dto.code,
      libelle: dto.libelle,
      filiere: { id: dto.filiereId },
      etablissement: { id: dto.etablissementId },
      anneeAcademique: { id: dto.anneeAcademiqueId },
    });
    return this.specialiteRepository.save(specialite);
  }

  async update(id: number, dto: UpdateSpecialiteDto) {
    await this.findOne(id);
    const updateData: any = { ...dto };
    if (dto.filiereId) {
      updateData.filiere = { id: dto.filiereId };
      delete updateData.filiereId;
    }
    if (dto.etablissementId) {
      updateData.etablissement = { id: dto.etablissementId };
      delete updateData.etablissementId;
    }
    if (dto.anneeAcademiqueId) {
      updateData.anneeAcademique = { id: dto.anneeAcademiqueId };
      delete updateData.anneeAcademiqueId;
    }
    await this.specialiteRepository.update(id, updateData);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.specialiteRepository.delete(id);
  }
}
