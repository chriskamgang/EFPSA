import { IsNumber, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';

export class CreateDossierReceptionDto {
  @IsNumber()
  @IsNotEmpty()
  inscriptionId: number;

  @IsOptional()
  @IsBoolean()
  btsMinesup?: boolean;

  @IsOptional()
  @IsBoolean()
  acteNaissance?: boolean;

  @IsOptional()
  @IsBoolean()
  bacGce?: boolean;

  @IsOptional()
  @IsBoolean()
  probation?: boolean;

  @IsOptional()
  @IsBoolean()
  cni?: boolean;
}
