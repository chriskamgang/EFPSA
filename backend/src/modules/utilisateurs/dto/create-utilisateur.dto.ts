import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsNumber, IsEnum } from 'class-validator';
import { RoleUtilisateur } from '../../../entities';

export class CreateUtilisateurDto {
  @IsString()
  @IsNotEmpty()
  compte: string;

  @IsString()
  @IsNotEmpty()
  motDePasse: string;

  @IsString()
  @IsNotEmpty()
  nom: string;

  @IsString()
  @IsNotEmpty()
  prenom: string;

  @IsEnum(RoleUtilisateur)
  @IsOptional()
  role?: RoleUtilisateur;

  @IsBoolean()
  @IsOptional()
  actif?: boolean;

  @IsNumber()
  @IsOptional()
  etablissementId?: number;
}
