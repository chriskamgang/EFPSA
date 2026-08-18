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

export enum LangueLettre {
  FR = 'FR',
  EN = 'EN',
}

@Entity('lettres_recommandation')
export class LettreRecommandation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ type: 'date' })
  dateDebut: Date;

  @Column({ type: 'date' })
  dateFin: Date;

  @Column({ type: 'varchar', length: 255, nullable: true })
  entreprise: string;

  @Column({ type: 'enum', enum: LangueLettre, default: LangueLettre.FR })
  langue: LangueLettre;

  @ManyToOne(() => Inscription, (inscription) => inscription.lettresRecommandation)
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
