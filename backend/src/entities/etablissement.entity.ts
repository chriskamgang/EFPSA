import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Specialite } from './specialite.entity';
import { Utilisateur } from './utilisateur.entity';

@Entity('etablissements')
export class Etablissement {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ type: 'varchar', length: 50, unique: true })
  code: string;

  @Column({ type: 'varchar', length: 255 })
  nom: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  adresse: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  bp: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  ville: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  telephone1: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  telephone2: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  fax: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  email: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  logoUrl: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => Specialite, (specialite) => specialite.etablissement)
  specialites: Specialite[];

  @OneToMany(() => Utilisateur, (utilisateur) => utilisateur.etablissement)
  utilisateurs: Utilisateur[];
}
