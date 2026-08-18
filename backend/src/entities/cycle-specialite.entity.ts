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
import { Cycle } from './cycle.entity';

@Entity('cycles_specialites')
export class CycleSpecialite {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ type: 'int' })
  specialiteId: number;

  @Column({ type: 'int' })
  niveau: number;

  @Column({ type: 'int' })
  cycleId: number;

  @ManyToOne(() => Specialite, (specialite) => specialite.cyclesSpecialites)
  @JoinColumn({ name: 'specialite_id' })
  specialite: Specialite;

  @ManyToOne(() => Cycle, (cycle) => cycle.cyclesSpecialites)
  @JoinColumn({ name: 'cycle_id' })
  cycle: Cycle;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
