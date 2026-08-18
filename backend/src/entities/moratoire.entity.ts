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
import { Inscription } from './inscription.entity';
import { Utilisateur } from './utilisateur.entity';
import { PaiementMoratoire } from './paiement-moratoire.entity';

export enum EtatMoratoire {
  EN_COURS = 'EN_COURS',
  SOLDE = 'SOLDE',
  ECHU = 'ECHU',
}

@Entity('moratoires')
export class Moratoire {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ type: 'int' })
  montantTotal: number;

  @Column({ type: 'date', nullable: true })
  dateEcheance: Date;

  @Column({ type: 'enum', enum: EtatMoratoire, default: EtatMoratoire.EN_COURS })
  etat: EtatMoratoire;

  @ManyToOne(() => Inscription, (inscription) => inscription.moratoires)
  @JoinColumn({ name: 'inscription_id' })
  inscription: Inscription;

  @ManyToOne(() => Utilisateur)
  @JoinColumn({ name: 'utilisateur_id' })
  utilisateur: Utilisateur;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => PaiementMoratoire, (pm) => pm.moratoire)
  paiementsMoratoire: PaiementMoratoire[];
}
