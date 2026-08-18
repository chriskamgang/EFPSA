import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TrancheScolarite } from '../../entities';
import { CreateTrancheScolariteDto } from './dto/create-tranche-scolarite.dto';
import { UpdateTrancheScolariteDto } from './dto/update-tranche-scolarite.dto';

@Injectable()
export class TranchesScolariteService {
  constructor(
    @InjectRepository(TrancheScolarite)
    private readonly trancheScolariteRepository: Repository<TrancheScolarite>,
  ) {}

  findAll() {
    return this.trancheScolariteRepository.find({
      relations: { specialite: true, anneeAcademique: true },
    });
  }

  async findOne(id: number) {
    const tranche = await this.trancheScolariteRepository.findOne({
      where: { id },
      relations: { specialite: true, anneeAcademique: true },
    });
    if (!tranche) throw new NotFoundException(`TrancheScolarite #${id} non trouvee`);
    return tranche;
  }

  filter(specialiteId?: number, niveau?: number, periode?: string) {
    const where: any = {};
    if (specialiteId) where.specialite = { id: specialiteId };
    if (niveau) where.niveau = niveau;
    if (periode) where.periode = periode;
    return this.trancheScolariteRepository.find({
      where,
      relations: { specialite: true, anneeAcademique: true },
    });
  }

  create(dto: CreateTrancheScolariteDto) {
    const tranche = this.trancheScolariteRepository.create({
      code: dto.code,
      libelle: dto.libelle,
      niveau: dto.niveau,
      periode: dto.periode,
      montant: dto.montant,
      dateEcheance: dto.dateEcheance,
      specialite: { id: dto.specialiteId },
      anneeAcademique: { id: dto.anneeAcademiqueId },
    });
    return this.trancheScolariteRepository.save(tranche);
  }

  async update(id: number, dto: UpdateTrancheScolariteDto) {
    await this.findOne(id);
    const updateData: any = { ...dto };
    if (dto.specialiteId) {
      updateData.specialite = { id: dto.specialiteId };
      delete updateData.specialiteId;
    }
    if (dto.anneeAcademiqueId) {
      updateData.anneeAcademique = { id: dto.anneeAcademiqueId };
      delete updateData.anneeAcademiqueId;
    }
    await this.trancheScolariteRepository.update(id, updateData);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.trancheScolariteRepository.delete(id);
  }
}
