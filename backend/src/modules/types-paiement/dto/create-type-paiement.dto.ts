import { IsString, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';

export class CreateTypePaiementDto {
  @IsString()
  @IsNotEmpty()
  code: string;

  @IsString()
  @IsNotEmpty()
  libelle: string;

  @IsBoolean()
  @IsOptional()
  conditionne?: boolean;
}
