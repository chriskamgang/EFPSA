import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Specialite } from './specialite.entity';
import { TrancheScolarite } from './tranche-scolarite.entity';
import { Inscription } from './inscription.entity';
import { Paiement } from './paiement.entity';

@Entity('annees_academiques')
export class AnneeAcademique {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ type: 'varchar', length: 20, unique: true })
  libelle: string;

  @Column({ type: 'date' })
  dateDebut: Date;

  @Column({ type: 'date' })
  dateFin: Date;

  @Column({ type: 'boolean', default: false })
  estActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => Specialite, (specialite) => specialite.anneeAcademique)
  specialites: Specialite[];

  @OneToMany(() => TrancheScolarite, (tranche) => tranche.anneeAcademique)
  tranchesScolarite: TrancheScolarite[];

  @OneToMany(() => Inscription, (inscription) => inscription.anneeAcademique)
  inscriptions: Inscription[];

  @OneToMany(() => Paiement, (paiement) => paiement.anneeAcademique)
  paiements: Paiement[];
}
