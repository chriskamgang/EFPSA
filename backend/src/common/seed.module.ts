import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Etablissement } from '../entities/etablissement.entity';
import { AnneeAcademique } from '../entities/annee-academique.entity';
import { Utilisateur } from '../entities/utilisateur.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: 'localhost',
      port: 3306,
      username: 'root',
      password: '',
      database: 'efpsa_gps',
      autoLoadEntities: true,
      synchronize: true,
    }),
    TypeOrmModule.forFeature([Etablissement, AnneeAcademique, Utilisateur]),
  ],
})
export class SeedModule {}
