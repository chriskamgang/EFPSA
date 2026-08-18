import { PartialType } from '@nestjs/mapped-types';
import { CreateDossierReceptionDto } from './create-dossier-reception.dto';

export class UpdateDossierReceptionDto extends PartialType(CreateDossierReceptionDto) {}
