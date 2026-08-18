import { PartialType } from '@nestjs/mapped-types';
import { CreateEtatSanteDto } from './create-etat-sante.dto';

export class UpdateEtatSanteDto extends PartialType(CreateEtatSanteDto) {}
