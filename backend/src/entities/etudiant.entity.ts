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
import { Region } from './region.entity';
import { Departement } from './departement.entity';
import { Examen } from './examen.entity';
import { EtatSante } from './etat-sante.entity';
import { Inscription } from './inscription.entity';
import { Paiement } from './paiement.entity';
import { SmsLog } from './sms-log.entity';

export enum SexeEtudiant {
  MASCULIN = 'MASCULIN',
  FEMININ = 'FEMININ',
}

@Entity('etudiants')
export class Etudiant {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ type: 'varchar', length: 50, unique: true })
  matricule: string;

  @Column({ type: 'varchar', length: 100 })
  nom: string;

  @Column({ type: 'varchar', length: 100 })
  prenom: string;

  @Column({ type: 'enum', enum: SexeEtudiant })
  sexe: SexeEtudiant;

  @Column({ type: 'date', nullable: true })
  dateNaissance: Date;

  @Column({ type: 'varchar', length: 100, nullable: true })
  lieuNaissance: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  domicile: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  telephone: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  langueVivante: string;

  @Column({ type: 'varchar', length: 100, default: 'CAMEROUN' })
  pays: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  email: string;

  @Column({ type: 'boolean', default: false })
  activiteProfessionnelle: boolean;

  @Column({ type: 'varchar', length: 255, nullable: true })
  entreprise: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  mention: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  numeroDiplome: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  session: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  dernierEtablissement: string;

  @Column({ type: 'varchar', length: 10, nullable: true })
  anneeObtentionDiplome: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  nomPere: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  telPere: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  nomMere: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  telMere: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  nomPersonneContact: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  telPersonneContact: string;

  @ManyToOne(() => Region)
  @JoinColumn({ name: 'region_origine_id' })
  regionOrigine: Region;

  @ManyToOne(() => Departement)
  @JoinColumn({ name: 'departement_origine_id' })
  departementOrigine: Departement;

  @ManyToOne(() => Examen)
  @JoinColumn({ name: 'examen_id' })
  examen: Examen;

  @ManyToOne(() => EtatSante)
  @JoinColumn({ name: 'etat_sante_id' })
  etatSante: EtatSante;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => Inscription, (inscription) => inscription.etudiant)
  inscriptions: Inscription[];

  @OneToMany(() => Paiement, (paiement) => paiement.etudiant)
  paiements: Paiement[];

  @OneToMany(() => SmsLog, (smsLog) => smsLog.etudiant)
  smsLogs: SmsLog[];
}
