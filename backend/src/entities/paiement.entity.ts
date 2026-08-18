import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Etudiant } from './etudiant.entity';
import { Inscription } from './inscription.entity';
import { TypePaiement } from './type-paiement.entity';
import { Banque } from './banque.entity';
import { Utilisateur } from './utilisateur.entity';
import { AnneeAcademique } from './annee-academique.entity';

@Entity('paiements')
export class Paiement {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ type: 'int', nullable: true })
  numero: number;

  @Column({ type: 'int' })
  montant: number;

  @Column({ type: 'date' })
  datePaiement: Date;

  @Column({ type: 'timestamp', nullable: true })
  dateMiseEnLigne: Date;

  @Column({ type: 'datetime', nullable: true })
  dateValidation: Date;

  @Column({ type: 'boolean', default: true })
  valide: boolean;

  @Column({ type: 'varchar', length: 255, nullable: true })
  lieuDepot: string;

  @Column({ type: 'date', nullable: true })
  dateVersement: Date;

  @Column({ type: 'varchar', length: 100, nullable: true })
  numeroRecu: string;

  @Column({ type: 'text', nullable: true })
  observation: string;

  @Column({ type: 'boolean', default: false })
  rembourse: boolean;

  @ManyToOne(() => Etudiant, (etudiant) => etudiant.paiements)
  @JoinColumn({ name: 'etudiant_id' })
  etudiant: Etudiant;

  @ManyToOne(() => Inscription, (inscription) => inscription.paiements)
  @JoinColumn({ name: 'inscription_id' })
  inscription: Inscription;

  @ManyToOne(() => TypePaiement)
  @JoinColumn({ name: 'type_paiement_id' })
  typePaiement: TypePaiement;

  @ManyToOne(() => Banque)
  @JoinColumn({ name: 'banque_id' })
  banque: Banque;

  @ManyToOne(() => Utilisateur)
  @JoinColumn({ name: 'utilisateur_saisie_id' })
  utilisateurSaisie: Utilisateur;

  @ManyToOne(() => Utilisateur)
  @JoinColumn({ name: 'utilisateur_validation_id' })
  utilisateurValidation: Utilisateur;

  @ManyToOne(() => AnneeAcademique, (annee) => annee.paiements)
  @JoinColumn({ name: 'annee_academique_id' })
  anneeAcademique: AnneeAcademique;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
