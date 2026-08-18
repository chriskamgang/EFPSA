import { IsString, IsNotEmpty } from 'class-validator';

export class LoginDto {
  @IsString()
  @IsNotEmpty()
  compte: string;

  @IsString()
  @IsNotEmpty()
  motDePasse: string;
}
