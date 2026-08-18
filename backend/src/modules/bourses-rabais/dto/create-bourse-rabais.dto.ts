import { IsNumber, IsNotEmpty, IsOptional, IsString, IsEnum } from 'class-validator';
import { TypeBourseRabais } from '../../../entities';

export class CreateBourseRabaisDto {
  @IsNumber()
  @IsNotEmpty()
  inscriptionId: number;

  @IsEnum(TypeBourseRabais)
  @IsNotEmpty()
  type: TypeBourseRabais;

  @IsOptional()
  @IsNumber()
  motifRabaisId?: number;

  @IsNumber()
  @IsNotEmpty()
  montant: number;

  @IsOptional()
  @IsString()
  observation?: string;
}
