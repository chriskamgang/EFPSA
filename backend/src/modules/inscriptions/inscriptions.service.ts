import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Inscription } from '../../entities';
import { CreateInscriptionDto } from './dto/create-inscription.dto';
import { UpdateInscriptionDto } from './dto/update-inscription.dto';

const INSCRIPTION_RELATIONS = {
  etudiant: true,
  anneeAcademique: true,
  specialite: true,
  cycle: true,
  banque: true,
  utilisateur: true,
};

@Injectable()
export class InscriptionsService {
  constructor(
    @InjectRepository(Inscription)
    private readonly inscriptionRepository: Repository<Inscription>,
  ) {}

  findAll() {
    return this.inscriptionRepository.find({
      relations: INSCRIPTION_RELATIONS,
    });
  }

  findByAnneeAcademique(anneeId: number) {
    return this.inscriptionRepository.find({
      where: { anneeAcademique: { id: anneeId } },
      relations: INSCRIPTION_RELATIONS,
    });
  }

  findByEtudiant(etudiantId: number) {
    return this.inscriptionRepository.find({
      where: { etudiant: { id: etudiantId } },
      relations: INSCRIPTION_RELATIONS,
    });
  }

  async findOne(id: number) {
    const inscription = await this.inscriptionRepository.findOne({
      where: { id },
      relations: INSCRIPTION_RELATIONS,
    });
    if (!inscription) throw new NotFoundException(`Inscription #${id} non trouvee`);
    return inscription;
  }

  create(dto: CreateInscriptionDto, userId: number) {
    const inscription = this.inscriptionRepository.create({
      niveau: dto.niveau,
      periode: dto.periode,
      boursier: dto.boursier,
      lieuDepot: dto.lieuDepot,
      montantInscription: dto.montantInscription,
      dateInscription: new Date(),
      dateVersement: dto.dateVersement ? new Date(dto.dateVersement) : undefined,
      numeroRecu: dto.numeroRecu,
      etudiant: { id: dto.etudiantId } as any,
      anneeAcademique: { id: dto.anneeAcademiqueId } as any,
      specialite: { id: dto.specialiteId } as any,
      cycle: { id: dto.cycleId } as any,
      banque: dto.banqueId ? { id: dto.banqueId } as any : undefined,
      utilisateur: { id: userId } as any,
    });
    return this.inscriptionRepository.save(inscription);
  }

  async validate(id: number, dto: any, userId: number) {
    await this.findOne(id);
    const updateData: any = {
      validee: true,
      dateValidation: new Date(),
      utilisateur: { id: userId },
    };
    if (dto.lieuDepot) updateData.lieuDepot = dto.lieuDepot;
    if (dto.banqueId) updateData.banque = { id: dto.banqueId };
    if (dto.dateVersement) updateData.dateVersement = new Date(dto.dateVersement);
    if (dto.numeroRecu) updateData.numeroRecu = dto.numeroRecu;
    await this.inscriptionRepository.update(id, updateData);
    return this.findOne(id);
  }

  async getRecuData(id: number) {
    const inscription = await this.inscriptionRepository.findOne({
      where: { id },
      relations: {
        ...INSCRIPTION_RELATIONS,
        paiements: { typePaiement: true, banque: true },
        boursesRabais: { motifRabais: true },
      },
    });
    if (!inscription) throw new NotFoundException(`Inscription #${id} non trouvee`);

    const totalPaye = (inscription.paiements || []).reduce(
      (sum, p) => sum + (p.montant || 0),
      0,
    );
    const totalBourseRabais = (inscription.boursesRabais || []).reduce(
      (sum, br) => sum + (br.montant || 0),
      0,
    );
    const resteAPayer = Math.max(
      0,
      (inscription.montantInscription || 0) - totalPaye - totalBourseRabais,
    );

    return {
      inscription,
      totalPaye,
      totalBourseRabais,
      resteAPayer,
    };
  }

  async changementSpecialite(dto: any, userId: number) {
    const inscription = await this.findOne(dto.inscriptionId);
    const updateData: any = {};
    if (dto.nouvelleSpecialiteId) {
      updateData.specialite = { id: dto.nouvelleSpecialiteId };
    }
    if (dto.cycleId) {
      updateData.cycle = { id: dto.cycleId };
    }
    if (dto.niveau) {
      updateData.niveau = dto.niveau;
    }
    if (dto.periode) {
      updateData.periode = dto.periode;
    }
    updateData.utilisateur = { id: userId };
    await this.inscriptionRepository.update(inscription.id, updateData);
    return this.findOne(inscription.id);
  }

  async update(id: number, dto: UpdateInscriptionDto) {
    await this.findOne(id);
    const updateData: any = { ...dto };
    if (dto.dateVersement) {
      updateData.dateVersement = new Date(dto.dateVersement);
    }
    if (dto.etudiantId) {
      updateData.etudiant = { id: dto.etudiantId };
      delete updateData.etudiantId;
    }
    if (dto.anneeAcademiqueId) {
      updateData.anneeAcademique = { id: dto.anneeAcademiqueId };
      delete updateData.anneeAcademiqueId;
    }
    if (dto.specialiteId) {
      updateData.specialite = { id: dto.specialiteId };
      delete updateData.specialiteId;
    }
    if (dto.cycleId) {
      updateData.cycle = { id: dto.cycleId };
      delete updateData.cycleId;
    }
    if (dto.banqueId) {
      updateData.banque = { id: dto.banqueId };
      delete updateData.banqueId;
    }
    await this.inscriptionRepository.update(id, updateData);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.inscriptionRepository.delete(id);
  }
}
