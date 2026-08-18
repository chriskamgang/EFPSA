import { PartialType } from '@nestjs/mapped-types';
import { CreateCycleSpecialiteDto } from './create-cycle-specialite.dto';

export class UpdateCycleSpecialiteDto extends PartialType(CreateCycleSpecialiteDto) {}
