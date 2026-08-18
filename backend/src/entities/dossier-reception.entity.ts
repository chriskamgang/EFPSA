import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Inscription } from './inscription.entity';
import { Utilisateur } from './utilisateur.entity';

@Entity('dossiers_reception')
export class DossierReception {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ type: 'boolean', default: false })
  btsMinesup: boolean;

  @Column({ type: 'boolean', default: false })
  acteNaissance: boolean;

  @Column({ type: 'boolean', default: false })
  bacGce: boolean;

  @Column({ type: 'boolean', default: false })
  probation: boolean;

  @Column({ type: 'boolean', default: false })
  cni: boolean;

  @ManyToOne(() => Inscription, (inscription) => inscription.dossiersReception)
  @JoinColumn({ name: 'inscription_id' })
  inscription: Inscription;

  @ManyToOne(() => Utilisateur)
  @JoinColumn({ name: 'utilisateur_id' })
  utilisateur: Utilisateur;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
