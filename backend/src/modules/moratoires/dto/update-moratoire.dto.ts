import { PartialType } from '@nestjs/mapped-types';
import { CreateMoratoireDto } from './create-moratoire.dto';

export class UpdateMoratoireDto extends PartialType(CreateMoratoireDto) {}
