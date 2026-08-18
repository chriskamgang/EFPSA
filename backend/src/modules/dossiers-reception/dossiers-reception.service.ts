import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DossierReception } from '../../entities';
import { CreateDossierReceptionDto } from './dto/create-dossier-reception.dto';
import { UpdateDossierReceptionDto } from './dto/update-dossier-reception.dto';

const DOSSIER_RECEPTION_RELATIONS = {
  inscription: { etudiant: true },
  utilisateur: true,
};

@Injectable()
export class DossiersReceptionService {
  constructor(
    @InjectRepository(DossierReception)
    private readonly dossierReceptionRepository: Repository<DossierReception>,
  ) {}

  findAll() {
    return this.dossierReceptionRepository.find({
      relations: DOSSIER_RECEPTION_RELATIONS,
    });
  }

  findByInscription(inscriptionId: number) {
    return this.dossierReceptionRepository.find({
      where: { inscription: { id: inscriptionId } },
      relations: DOSSIER_RECEPTION_RELATIONS,
    });
  }

  async findOne(id: number) {
    const dossier = await this.dossierReceptionRepository.findOne({
      where: { id },
      relations: DOSSIER_RECEPTION_RELATIONS,
    });
    if (!dossier) throw new NotFoundException(`DossierReception #${id} non trouve`);
    return dossier;
  }

  create(dto: CreateDossierReceptionDto, userId: number) {
    const dossier = this.dossierReceptionRepository.create({
      btsMinesup: dto.btsMinesup ?? false,
      acteNaissance: dto.acteNaissance ?? false,
      bacGce: dto.bacGce ?? false,
      probation: dto.probation ?? false,
      cni: dto.cni ?? false,
      inscription: { id: dto.inscriptionId } as any,
      utilisateur: { id: userId } as any,
    });
    return this.dossierReceptionRepository.save(dossier);
  }

  async update(id: number, dto: UpdateDossierReceptionDto) {
    await this.findOne(id);
    const updateData: any = { ...dto };
    if (dto.inscriptionId) {
      updateData.inscription = { id: dto.inscriptionId };
      delete updateData.inscriptionId;
    }
    await this.dossierReceptionRepository.update(id, updateData);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.dossierReceptionRepository.delete(id);
  }
}
