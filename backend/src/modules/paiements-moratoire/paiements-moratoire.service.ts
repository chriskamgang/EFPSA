import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaiementMoratoire, Moratoire, EtatMoratoire } from '../../entities';
import { CreatePaiementMoratoireDto } from './dto/create-paiement-moratoire.dto';
import { UpdatePaiementMoratoireDto } from './dto/update-paiement-moratoire.dto';

const PAIEMENT_MORATOIRE_RELATIONS = {
  moratoire: { inscription: true },
  banque: true,
  utilisateur: true,
};

@Injectable()
export class PaiementsMoratoireService {
  constructor(
    @InjectRepository(PaiementMoratoire)
    private readonly paiementMoratoireRepository: Repository<PaiementMoratoire>,
    @InjectRepository(Moratoire)
    private readonly moratoireRepository: Repository<Moratoire>,
  ) {}

  findAll() {
    return this.paiementMoratoireRepository.find({
      relations: PAIEMENT_MORATOIRE_RELATIONS,
    });
  }

  findByMoratoire(moratoireId: number) {
    return this.paiementMoratoireRepository.find({
      where: { moratoire: { id: moratoireId } },
      relations: PAIEMENT_MORATOIRE_RELATIONS,
    });
  }

  async findOne(id: number) {
    const paiementMoratoire = await this.paiementMoratoireRepository.findOne({
      where: { id },
      relations: PAIEMENT_MORATOIRE_RELATIONS,
    });
    if (!paiementMoratoire) throw new NotFoundException(`PaiementMoratoire #${id} non trouve`);
    return paiementMoratoire;
  }

  async create(dto: CreatePaiementMoratoireDto, userId: number) {
    const moratoire = await this.moratoireRepository.findOne({
      where: { id: dto.moratoireId },
      relations: { paiementsMoratoire: true },
    });
    if (!moratoire) throw new NotFoundException(`Moratoire #${dto.moratoireId} non trouve`);

    const paiementMoratoire = this.paiementMoratoireRepository.create({
      montant: dto.montant,
      datePaiement: dto.datePaiement ? new Date(dto.datePaiement) : new Date(),
      numeroRecu: dto.numeroRecu,
      moratoire: { id: dto.moratoireId } as any,
      banque: dto.banqueId ? { id: dto.banqueId } as any : undefined,
      utilisateur: { id: userId } as any,
    });
    const saved = await this.paiementMoratoireRepository.save(paiementMoratoire);

    // Recalculate total paid on moratoire
    const allPaiements = await this.paiementMoratoireRepository.find({
      where: { moratoire: { id: dto.moratoireId } },
    });
    const totalPaye = allPaiements.reduce((sum, p) => sum + p.montant, 0);

    if (totalPaye >= moratoire.montantTotal) {
      await this.moratoireRepository.update(dto.moratoireId, {
        etat: EtatMoratoire.SOLDE,
      });
    }

    return this.findOne(saved.id);
  }

  async update(id: number, dto: UpdatePaiementMoratoireDto) {
    await this.findOne(id);
    const updateData: any = { ...dto };
    if (dto.datePaiement) {
      updateData.datePaiement = new Date(dto.datePaiement);
    }
    if (dto.moratoireId) {
      updateData.moratoire = { id: dto.moratoireId };
      delete updateData.moratoireId;
    }
    if (dto.banqueId) {
      updateData.banque = { id: dto.banqueId };
      delete updateData.banqueId;
    }
    await this.paiementMoratoireRepository.update(id, updateData);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.paiementMoratoireRepository.delete(id);
  }
}
