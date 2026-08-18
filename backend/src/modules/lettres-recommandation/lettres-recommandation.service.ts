import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LettreRecommandation } from '../../entities';
import { CreateLettreRecommandationDto } from './dto/create-lettre-recommandation.dto';
import { UpdateLettreRecommandationDto } from './dto/update-lettre-recommandation.dto';

const LETTRE_RECOMMANDATION_RELATIONS = {
  inscription: { etudiant: true },
  utilisateur: true,
};

@Injectable()
export class LettresRecommandationService {
  constructor(
    @InjectRepository(LettreRecommandation)
    private readonly lettreRecommandationRepository: Repository<LettreRecommandation>,
  ) {}

  findAll() {
    return this.lettreRecommandationRepository.find({
      relations: LETTRE_RECOMMANDATION_RELATIONS,
    });
  }

  findByInscription(inscriptionId: number) {
    return this.lettreRecommandationRepository.find({
      where: { inscription: { id: inscriptionId } },
      relations: LETTRE_RECOMMANDATION_RELATIONS,
    });
  }

  async findOne(id: number) {
    const lettre = await this.lettreRecommandationRepository.findOne({
      where: { id },
      relations: LETTRE_RECOMMANDATION_RELATIONS,
    });
    if (!lettre) throw new NotFoundException(`LettreRecommandation #${id} non trouvee`);
    return lettre;
  }

  create(dto: CreateLettreRecommandationDto, userId: number) {
    const lettre = this.lettreRecommandationRepository.create({
      dateDebut: new Date(dto.dateDebut),
      dateFin: new Date(dto.dateFin),
      entreprise: dto.entreprise,
      langue: dto.langue,
      inscription: { id: dto.inscriptionId } as any,
      utilisateur: { id: userId } as any,
    });
    return this.lettreRecommandationRepository.save(lettre);
  }

  async update(id: number, dto: UpdateLettreRecommandationDto) {
    await this.findOne(id);
    const updateData: any = { ...dto };
    if (dto.dateDebut) {
      updateData.dateDebut = new Date(dto.dateDebut);
    }
    if (dto.dateFin) {
      updateData.dateFin = new Date(dto.dateFin);
    }
    if (dto.inscriptionId) {
      updateData.inscription = { id: dto.inscriptionId };
      delete updateData.inscriptionId;
    }
    await this.lettreRecommandationRepository.update(id, updateData);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.lettreRecommandationRepository.delete(id);
  }
}
