import { IsNumber, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreatePaiementMoratoireDto {
  @IsNumber()
  @IsNotEmpty()
  moratoireId: number;

  @IsNumber()
  @IsNotEmpty()
  montant: number;

  @IsOptional()
  @IsString()
  datePaiement?: string;

  @IsOptional()
  @IsString()
  numeroRecu?: string;

  @IsOptional()
  @IsNumber()
  banqueId?: number;
}
