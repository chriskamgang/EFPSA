import { IsString, IsNotEmpty, IsOptional, IsEnum, IsBoolean, IsNumber } from 'class-validator';
import { SexeEtudiant } from '../../../entities/etudiant.entity';

export class CreateEtudiantDto {
  @IsString()
  @IsNotEmpty()
  matricule: string;

  @IsString()
  @IsNotEmpty()
  nom: string;

  @IsString()
  @IsNotEmpty()
  prenom: string;

  @IsEnum(SexeEtudiant)
  sexe: SexeEtudiant;

  @IsOptional()
  @IsString()
  dateNaissance?: string;

  @IsOptional()
  @IsString()
  lieuNaissance?: string;

  @IsOptional()
  @IsString()
  domicile?: string;

  @IsOptional()
  @IsString()
  telephone?: string;

  @IsOptional()
  @IsString()
  langueVivante?: string;

  @IsOptional()
  @IsString()
  pays?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsBoolean()
  activiteProfessionnelle?: boolean;

  @IsOptional()
  @IsString()
  entreprise?: string;

  @IsOptional()
  @IsString()
  mention?: string;

  @IsOptional()
  @IsString()
  numeroDiplome?: string;

  @IsOptional()
  @IsString()
  session?: string;

  @IsOptional()
  @IsString()
  dernierEtablissement?: string;

  @IsOptional()
  @IsString()
  anneeObtentionDiplome?: string;

  @IsOptional()
  @IsString()
  nomPere?: string;

  @IsOptional()
  @IsString()
  telPere?: string;

  @IsOptional()
  @IsString()
  nomMere?: string;

  @IsOptional()
  @IsString()
  telMere?: string;

  @IsOptional()
  @IsString()
  nomPersonneContact?: string;

  @IsOptional()
  @IsString()
  telPersonneContact?: string;

  @IsOptional()
  @IsNumber()
  regionOrigineId?: number;

  @IsOptional()
  @IsNumber()
  departementOrigineId?: number;

  @IsOptional()
  @IsNumber()
  examenId?: number;

  @IsOptional()
  @IsNumber()
  etatSanteId?: number;
}
