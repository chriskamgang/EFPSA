import { IsString, IsNotEmpty, IsNumber } from 'class-validator';

export class CreateDepartementDto {
  @IsString()
  @IsNotEmpty()
  code: string;

  @IsString()
  @IsNotEmpty()
  nom: string;

  @IsNumber()
  @IsNotEmpty()
  regionId: number;
}
