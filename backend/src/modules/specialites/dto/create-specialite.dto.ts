import { IsString, IsNotEmpty, IsNumber } from 'class-validator';

export class CreateSpecialiteDto {
  @IsString()
  @IsNotEmpty()
  code: string;

  @IsString()
  @IsNotEmpty()
  libelle: string;

  @IsNumber()
  @IsNotEmpty()
  filiereId: number;

  @IsNumber()
  @IsNotEmpty()
  etablissementId: number;

  @IsNumber()
  @IsNotEmpty()
  anneeAcademiqueId: number;
}
