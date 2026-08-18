import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Etudiant } from './etudiant.entity';
import { Utilisateur } from './utilisateur.entity';

export enum TypeSms {
  INSOLVABLE = 'INSOLVABLE',
  SIMPLE = 'SIMPLE',
}

@Entity('sms_logs')
export class SmsLog {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ type: 'varchar', length: 20 })
  telephone: string;

  @Column({ type: 'text' })
  message: string;

  @Column({ type: 'enum', enum: TypeSms })
  type: TypeSms;

  @Column({ type: 'varchar', length: 50, default: 'ENVOYE' })
  statut: string;

  @ManyToOne(() => Etudiant, (etudiant) => etudiant.smsLogs)
  @JoinColumn({ name: 'etudiant_id' })
  etudiant: Etudiant;

  @ManyToOne(() => Utilisateur)
  @JoinColumn({ name: 'utilisateur_id' })
  utilisateur: Utilisateur;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
