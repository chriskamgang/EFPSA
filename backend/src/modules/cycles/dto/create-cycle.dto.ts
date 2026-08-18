import { IsString, IsNotEmpty, IsOptional, IsNumber } from 'class-validator';

export class CreateCycleDto {
  @IsString()
  @IsNotEmpty()
  code: string;

  @IsString()
  @IsNotEmpty()
  libelle: string;

  @IsNumber()
  @IsOptional()
  montantInscription?: number;
}
