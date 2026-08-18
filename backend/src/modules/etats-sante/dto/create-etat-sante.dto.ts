import { IsString, IsNotEmpty } from 'class-validator';

export class CreateEtatSanteDto {
  @IsString()
  @IsNotEmpty()
  code: string;

  @IsString()
  @IsNotEmpty()
  libelle: string;
}
