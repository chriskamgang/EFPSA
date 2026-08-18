import { IsString, IsNotEmpty } from 'class-validator';

export class CreateMotifRabaisDto {
  @IsString()
  @IsNotEmpty()
  code: string;

  @IsString()
  @IsNotEmpty()
  libelle: string;
}
