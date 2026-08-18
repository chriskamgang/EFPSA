import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  UpdateDateColumn,
  Unique,
} from 'typeorm';

@Entity('site_contents')
@Unique(['pageKey', 'sectionKey'])
export class SiteContent {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ type: 'varchar', length: 100 })
  pageKey: string;

  @Column({ type: 'varchar', length: 100 })
  sectionKey: string;

  @Column({ type: 'text' })
  contenu: string;

  @Column({ type: 'varchar', length: 50, default: 'text' })
  type: string;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
