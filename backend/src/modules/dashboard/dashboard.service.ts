import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Etudiant, Inscription, Paiement } from '../../entities';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Etudiant)
    private readonly etudiantRepository: Repository<Etudiant>,
    @InjectRepository(Inscription)
    private readonly inscriptionRepository: Repository<Inscription>,
    @InjectRepository(Paiement)
    private readonly paiementRepository: Repository<Paiement>,
  ) {}

  async getStats() {
    const totalEtudiants = await this.etudiantRepository.count();
    const totalInscriptions = await this.inscriptionRepository.count();

    const { totalPaiements } = await this.paiementRepository
      .createQueryBuilder('p')
      .select('COALESCE(SUM(p.montant), 0)', 'totalPaiements')
      .getRawOne();

    const nbPaiements = await this.paiementRepository.count();

    const { totalMontantInscription } = await this.inscriptionRepository
      .createQueryBuilder('i')
      .select('COALESCE(SUM(i.montantInscription), 0)', 'totalMontantInscription')
      .getRawOne();

    const tauxRecouvrement =
      totalMontantInscription > 0
        ? Math.round((totalPaiements / totalMontantInscription) * 10000) / 100
        : 0;

    const paiementsRecents = await this.paiementRepository.find({
      order: { datePaiement: 'DESC' },
      take: 10,
      relations: {
        inscription: { etudiant: true },
        typePaiement: true,
      },
    });

    // Alertes: inscriptions where montantInscription - total paid > 0
    const alertes = await this.inscriptionRepository
      .createQueryBuilder('i')
      .leftJoin('i.paiements', 'p')
      .leftJoinAndSelect('i.etudiant', 'e')
      .leftJoinAndSelect('i.specialite', 's')
      .leftJoinAndSelect('i.cycle', 'c')
      .select([
        'i.id',
        'i.niveau',
        'i.montantInscription',
        'e.id',
        'e.nom',
        'e.prenom',
        'e.matricule',
        's.id',
        's.libelle',
        'c.id',
        'c.libelle',
      ])
      .addSelect('COALESCE(SUM(p.montant), 0)', 'totalPaye')
      .groupBy('i.id')
      .addGroupBy('e.id')
      .addGroupBy('s.id')
      .addGroupBy('c.id')
      .having('i.montantInscription - COALESCE(SUM(p.montant), 0) > 0')
      .orderBy('i.montantInscription - COALESCE(SUM(p.montant), 0)', 'DESC')
      .limit(5)
      .getRawAndEntities();

    const alertesFormatted = alertes.entities.map((inscription, index) => {
      const raw = alertes.raw[index];
      const totalPaye = Number(raw.totalPaye) || 0;
      const reste = inscription.montantInscription - totalPaye;
      return {
        inscriptionId: inscription.id,
        etudiant: inscription.etudiant,
        specialite: (inscription as any).specialite,
        cycle: (inscription as any).cycle,
        niveau: inscription.niveau,
        montantInscription: inscription.montantInscription,
        totalPaye,
        resteAPayer: reste,
      };
    });

    return {
      totalEtudiants,
      totalInscriptions,
      totalPaiements: Number(totalPaiements) || 0,
      nbPaiements,
      tauxRecouvrement,
      paiementsRecents,
      alertes: alertesFormatted,
    };
  }
}
