import { PartialType } from '@nestjs/mapped-types';
import { CreateAnneeAcademiqueDto } from './create-annee-academique.dto';

export class UpdateAnneeAcademiqueDto extends PartialType(CreateAnneeAcademiqueDto) {}
