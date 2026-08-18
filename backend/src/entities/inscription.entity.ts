import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Etudiant } from './etudiant.entity';
import { AnneeAcademique } from './annee-academique.entity';
import { Specialite } from './specialite.entity';
import { Cycle } from './cycle.entity';
import { Banque } from './banque.entity';
import { Utilisateur } from './utilisateur.entity';
import { Paiement } from './paiement.entity';
import { BourseRabais } from './bourse-rabais.entity';
import { Moratoire } from './moratoire.entity';
import { DossierReception } from './dossier-reception.entity';
import { LettreRecommandation } from './lettre-recommandation.entity';

@Entity('inscriptions')
export class Inscription {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ type: 'int' })
  niveau: number;

  @Column({ type: 'varchar', length: 20, nullable: true })
  periode: string;

  @Column({ type: 'boolean', default: false })
  boursier: boolean;

  @Column({ type: 'boolean', default: false })
  redoublant: boolean;

  @Column({ type: 'boolean', default: false })
  demission: boolean;

  @Column({ type: 'boolean', default: false })
  moratoire: boolean;

  @Column({ type: 'int', default: 0 })
  montantInscription: number;

  @Column({ type: 'date', nullable: true })
  dateInscription: Date;

  @Column({ type: 'date', nullable: true })
  dateValidation: Date;

  @Column({ type: 'varchar', length: 255, nullable: true })
  lieuDepot: string;

  @Column({ type: 'date', nullable: true })
  dateVersement: Date;

  @Column({ type: 'varchar', length: 100, nullable: true })
  numeroRecu: string;

  @Column({ type: 'boolean', default: false })
  validee: boolean;

  @ManyToOne(() => Etudiant, (etudiant) => etudiant.inscriptions)
  @JoinColumn({ name: 'etudiant_id' })
  etudiant: Etudiant;

  @ManyToOne(() => AnneeAcademique, (annee) => annee.inscriptions)
  @JoinColumn({ name: 'annee_academique_id' })
  anneeAcademique: AnneeAcademique;

  @ManyToOne(() => Specialite, (specialite) => specialite.inscriptions)
  @JoinColumn({ name: 'specialite_id' })
  specialite: Specialite;

  @ManyToOne(() => Cycle, (cycle) => cycle.inscriptions)
  @JoinColumn({ name: 'cycle_id' })
  cycle: Cycle;

  @ManyToOne(() => Banque)
  @JoinColumn({ name: 'banque_id' })
  banque: Banque;

  @ManyToOne(() => Utilisateur)
  @JoinColumn({ name: 'utilisateur_id' })
  utilisateur: Utilisateur;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => Paiement, (paiement) => paiement.inscription)
  paiements: Paiement[];

  @OneToMany(() => BourseRabais, (br) => br.inscription)
  boursesRabais: BourseRabais[];

  @OneToMany(() => Moratoire, (moratoire) => moratoire.inscription)
  moratoires: Moratoire[];

  @OneToMany(() => DossierReception, (dossier) => dossier.inscription)
  dossiersReception: DossierReception[];

  @OneToMany(() => LettreRecommandation, (lettre) => lettre.inscription)
  lettresRecommandation: LettreRecommandation[];
}
