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
import { Filiere } from './filiere.entity';
import { Etablissement } from './etablissement.entity';
import { AnneeAcademique } from './annee-academique.entity';
import { CycleSpecialite } from './cycle-specialite.entity';
import { TrancheScolarite } from './tranche-scolarite.entity';
import { Inscription } from './inscription.entity';

@Entity('specialites')
export class Specialite {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ type: 'varchar', length: 50, unique: true })
  code: string;

  @Column({ type: 'varchar', length: 255 })
  libelle: string;

  @ManyToOne(() => Filiere, (filiere) => filiere.specialites)
  @JoinColumn({ name: 'filiere_id' })
  filiere: Filiere;

  @ManyToOne(() => Etablissement, (etablissement) => etablissement.specialites)
  @JoinColumn({ name: 'etablissement_id' })
  etablissement: Etablissement;

  @ManyToOne(() => AnneeAcademique, (annee) => annee.specialites)
  @JoinColumn({ name: 'annee_academique_id' })
  anneeAcademique: AnneeAcademique;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => CycleSpecialite, (cs) => cs.specialite)
  cyclesSpecialites: CycleSpecialite[];

  @OneToMany(() => TrancheScolarite, (tranche) => tranche.specialite)
  tranchesScolarite: TrancheScolarite[];

  @OneToMany(() => Inscription, (inscription) => inscription.specialite)
  inscriptions: Inscription[];
}
