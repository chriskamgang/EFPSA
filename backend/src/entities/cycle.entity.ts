import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { CycleSpecialite } from './cycle-specialite.entity';
import { Inscription } from './inscription.entity';

@Entity('cycles')
export class Cycle {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ type: 'varchar', length: 50, unique: true })
  code: string;

  @Column({ type: 'varchar', length: 255 })
  libelle: string;

  @Column({ type: 'int', default: 0 })
  montantInscription: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => CycleSpecialite, (cs) => cs.cycle)
  cyclesSpecialites: CycleSpecialite[];

  @OneToMany(() => Inscription, (inscription) => inscription.cycle)
  inscriptions: Inscription[];
}
