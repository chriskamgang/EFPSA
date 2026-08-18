import { IsString, IsNotEmpty, IsNumber, IsOptional, IsDate } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateTrancheScolariteDto {
  @IsString()
  @IsNotEmpty()
  code: string;

  @IsString()
  @IsNotEmpty()
  libelle: string;

  @IsNumber()
  @IsNotEmpty()
  specialiteId: number;

  @IsNumber()
  @IsNotEmpty()
  niveau: number;

  @IsString()
  @IsNotEmpty()
  periode: string;

  @IsNumber()
  @IsNotEmpty()
  montant: number;

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  dateEcheance?: Date;

  @IsNumber()
  @IsNotEmpty()
  anneeAcademiqueId: number;
}
