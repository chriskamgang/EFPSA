import { PartialType } from '@nestjs/mapped-types';
import { CreatePaiementMoratoireDto } from './create-paiement-moratoire.dto';

export class UpdatePaiementMoratoireDto extends PartialType(CreatePaiementMoratoireDto) {}
