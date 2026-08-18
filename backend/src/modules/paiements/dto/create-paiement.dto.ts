import { IsNumber, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreatePaiementDto {
  @IsNumber()
  @IsNotEmpty()
  inscriptionId: number;

  @IsNumber()
  @IsNotEmpty()
  typePaiementId: number;

  @IsNumber()
  @IsNotEmpty()
  montant: number;

  @IsOptional()
  @IsNumber()
  banqueId?: number;

  @IsOptional()
  @IsString()
  dateVersement?: string;

  @IsOptional()
  @IsString()
  numeroRecu?: string;

  @IsOptional()
  @IsString()
  observation?: string;
}
