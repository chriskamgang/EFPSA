import { PartialType } from '@nestjs/mapped-types';
import { CreateLettreRecommandationDto } from './create-lettre-recommandation.dto';

export class UpdateLettreRecommandationDto extends PartialType(CreateLettreRecommandationDto) {}
