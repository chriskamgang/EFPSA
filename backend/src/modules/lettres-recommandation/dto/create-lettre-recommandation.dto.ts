import { IsNumber, IsNotEmpty, IsOptional, IsString, IsEnum } from 'class-validator';
import { LangueLettre } from '../../../entities';

export class CreateLettreRecommandationDto {
  @IsNumber()
  @IsNotEmpty()
  inscriptionId: number;

  @IsString()
  @IsNotEmpty()
  dateDebut: string;

  @IsString()
  @IsNotEmpty()
  dateFin: string;

  @IsOptional()
  @IsString()
  entreprise?: string;

  @IsOptional()
  @IsEnum(LangueLettre)
  langue?: LangueLettre;
}
