import { IsNumber, IsNotEmpty, IsOptional, IsBoolean, IsString } from 'class-validator';

export class CreateInscriptionDto {
  @IsNumber()
  @IsNotEmpty()
  etudiantId: number;

  @IsNumber()
  @IsNotEmpty()
  anneeAcademiqueId: number;

  @IsNumber()
  @IsNotEmpty()
  specialiteId: number;

  @IsNumber()
  @IsNotEmpty()
  cycleId: number;

  @IsNumber()
  @IsNotEmpty()
  niveau: number;

  @IsOptional()
  @IsString()
  periode?: string;

  @IsOptional()
  @IsBoolean()
  boursier?: boolean;

  @IsOptional()
  @IsString()
  lieuDepot?: string;

  @IsOptional()
  @IsNumber()
  montantInscription?: number;

  @IsOptional()
  @IsNumber()
  banqueId?: number;

  @IsOptional()
  @IsString()
  dateVersement?: string;

  @IsOptional()
  @IsString()
  numeroRecu?: string;
}
