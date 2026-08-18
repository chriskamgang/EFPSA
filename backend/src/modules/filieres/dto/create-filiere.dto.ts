import { IsString, IsNotEmpty, IsOptional, IsNumber } from 'class-validator';

export class CreateFiliereDto {
  @IsString()
  @IsNotEmpty()
  code: string;

  @IsString()
  @IsNotEmpty()
  libelle: string;

  @IsString()
  @IsOptional()
  categorie?: string;

  @IsNumber()
  @IsOptional()
  montantInscription?: number;
}
