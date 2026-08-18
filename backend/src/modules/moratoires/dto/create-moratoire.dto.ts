import { IsNumber, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateMoratoireDto {
  @IsNumber()
  @IsNotEmpty()
  inscriptionId: number;

  @IsNumber()
  @IsNotEmpty()
  montantTotal: number;

  @IsOptional()
  @IsString()
  dateEcheance?: string;
}
