import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Specialite } from './specialite.entity';
import { AnneeAcademique } from './annee-academique.entity';

@Entity('tranches_scolarite')
export class TrancheScolarite {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ type: 'varchar', length: 50 })
  code: string;

  @Column({ type: 'varchar', length: 255 })
  libelle: string;

  @Column({ type: 'int' })
  niveau: number;

  @Column({ type: 'varchar', length: 20 })
  periode: string;

  @Column({ type: 'int' })
  montant: number;

  @Column({ type: 'date', nullable: true })
  dateEcheance: Date;

  @ManyToOne(() => Specialite, (specialite) => specialite.tranchesScolarite)
  @JoinColumn({ name: 'specialite_id' })
  specialite: Specialite;

  @ManyToOne(() => AnneeAcademique, (annee) => annee.tranchesScolarite)
  @JoinColumn({ name: 'annee_academique_id' })
  anneeAcademique: AnneeAcademique;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
