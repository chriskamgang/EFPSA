import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Moratoire } from './moratoire.entity';
import { Banque } from './banque.entity';
import { Utilisateur } from './utilisateur.entity';

@Entity('paiements_moratoire')
export class PaiementMoratoire {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ type: 'int' })
  montant: number;

  @Column({ type: 'date' })
  datePaiement: Date;

  @Column({ type: 'varchar', length: 100, nullable: true })
  numeroRecu: string;

  @ManyToOne(() => Moratoire, (moratoire) => moratoire.paiementsMoratoire)
  @JoinColumn({ name: 'moratoire_id' })
  moratoire: Moratoire;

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
}
