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
import { MotifRabais } from './motif-rabais.entity';
import { Utilisateur } from './utilisateur.entity';

export enum TypeBourseRabais {
  BOURSE = 'BOURSE',
  RABAIS = 'RABAIS',
}

@Entity('bourses_rabais')
export class BourseRabais {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ type: 'enum', enum: TypeBourseRabais })
  type: TypeBourseRabais;

  @Column({ type: 'int' })
  montant: number;

  @Column({ type: 'text', nullable: true })
  observation: string;

  @ManyToOne(() => Inscription, (inscription) => inscription.boursesRabais)
  @JoinColumn({ name: 'inscription_id' })
  inscription: Inscription;

  @ManyToOne(() => MotifRabais)
  @JoinColumn({ name: 'motif_rabais_id' })
  motifRabais: MotifRabais;

  @ManyToOne(() => Utilisateur)
  @JoinColumn({ name: 'utilisateur_id' })
  utilisateur: Utilisateur;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
