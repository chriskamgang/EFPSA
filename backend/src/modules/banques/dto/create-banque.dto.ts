import { IsString, IsNotEmpty, IsOptional, IsEmail } from 'class-validator';

export class CreateBanqueDto {
  @IsString()
  @IsNotEmpty()
  code: string;

  @IsString()
  @IsNotEmpty()
  nom: string;

  @IsString()
  @IsOptional()
  telephone1?: string;

  @IsString()
  @IsOptional()
  telephone2?: string;

  @IsString()
  @IsOptional()
  adresse?: string;

  @IsString()
  @IsOptional()
  email?: string;
}
