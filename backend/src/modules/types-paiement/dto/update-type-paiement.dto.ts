import { PartialType } from '@nestjs/mapped-types';
import { CreateTypePaiementDto } from './create-type-paiement.dto';

export class UpdateTypePaiementDto extends PartialType(CreateTypePaiementDto) {}
