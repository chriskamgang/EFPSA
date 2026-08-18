import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsDate } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateAnneeAcademiqueDto {
  @IsString()
  @IsNotEmpty()
  libelle: string;

  @IsDate()
  @IsNotEmpty()
  @Type(() => Date)
  dateDebut: Date;

  @IsDate()
  @IsNotEmpty()
  @Type(() => Date)
  dateFin: Date;

  @IsBoolean()
  @IsOptional()
  estActive?: boolean;
}
