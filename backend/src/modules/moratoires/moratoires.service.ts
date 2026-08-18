import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Moratoire, EtatMoratoire } from '../../entities';
import { CreateMoratoireDto } from './dto/create-moratoire.dto';
import { UpdateMoratoireDto } from './dto/update-moratoire.dto';

const MORATOIRE_RELATIONS = {
  inscription: { etudiant: true },
  utilisateur: true,
  paiementsMoratoire: true,
};

@Injectable()
export class MoratoiresService {
  constructor(
    @InjectRepository(Moratoire)
    private readonly moratoireRepository: Repository<Moratoire>,
  ) {}

  findAll() {
    return this.moratoireRepository.find({
      relations: MORATOIRE_RELATIONS,
    });
  }

  findByInscription(inscriptionId: number) {
    return this.moratoireRepository.find({
      where: { inscription: { id: inscriptionId } },
      relations: MORATOIRE_RELATIONS,
    });
  }

  async findOne(id: number) {
    const moratoire = await this.moratoireRepository.findOne({
      where: { id },
      relations: MORATOIRE_RELATIONS,
    });
    if (!moratoire) throw new NotFoundException(`Moratoire #${id} non trouve`);
    return moratoire;
  }

  create(dto: CreateMoratoireDto, userId: number) {
    const moratoire = this.moratoireRepository.create({
      montantTotal: dto.montantTotal,
      dateEcheance: dto.dateEcheance ? new Date(dto.dateEcheance) : undefined,
      etat: EtatMoratoire.EN_COURS,
      inscription: { id: dto.inscriptionId } as any,
      utilisateur: { id: userId } as any,
    });
    return this.moratoireRepository.save(moratoire);
  }

  async approuver(id: number) {
    await this.findOne(id);
    await this.moratoireRepository.update(id, {
      etat: EtatMoratoire.EN_COURS,
    });
    return this.findOne(id);
  }

  async solder(id: number) {
    await this.findOne(id);
    await this.moratoireRepository.update(id, {
      etat: EtatMoratoire.SOLDE,
    });
    return this.findOne(id);
  }

  async update(id: number, dto: UpdateMoratoireDto) {
    await this.findOne(id);
    const updateData: any = { ...dto };
    if (dto.dateEcheance) {
      updateData.dateEcheance = new Date(dto.dateEcheance);
    }
    if (dto.inscriptionId) {
      updateData.inscription = { id: dto.inscriptionId };
      delete updateData.inscriptionId;
    }
    await this.moratoireRepository.update(id, updateData);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.moratoireRepository.delete(id);
  }
}
