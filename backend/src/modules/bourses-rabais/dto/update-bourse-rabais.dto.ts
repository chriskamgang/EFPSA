import { PartialType } from '@nestjs/mapped-types';
import { CreateBourseRabaisDto } from './create-bourse-rabais.dto';

export class UpdateBourseRabaisDto extends PartialType(CreateBourseRabaisDto) {}
