import { PartialType } from '@nestjs/mapped-types';
import { CreateMotifRabaisDto } from './create-motif-rabais.dto';

export class UpdateMotifRabaisDto extends PartialType(CreateMotifRabaisDto) {}
