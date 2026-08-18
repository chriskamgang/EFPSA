import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Etablissement } from './etablissement.entity';

export enum RoleUtilisateur {
  ADMIN = 'admin',
  COMPTABLE = 'comptable',
  SECRETAIRE = 'secretaire',
  CONSULTATION = 'consultation',
}

@Entity('utilisateurs')
export class Utilisateur {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ type: 'varchar', length: 100, unique: true })
  compte: string;

  @Column({ type: 'varchar', length: 255 })
  motDePasse: string;

  @Column({ type: 'varchar', length: 100 })
  nom: string;

  @Column({ type: 'varchar', length: 100 })
  prenom: string;

  @Column({ type: 'enum', enum: RoleUtilisateur, default: RoleUtilisateur.CONSULTATION })
  role: RoleUtilisateur;

  @Column({ type: 'boolean', default: true })
  actif: boolean;

  @ManyToOne(() => Etablissement, (etablissement) => etablissement.utilisateurs)
  @JoinColumn({ name: 'etablissement_id' })
  etablissement: Etablissement;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
