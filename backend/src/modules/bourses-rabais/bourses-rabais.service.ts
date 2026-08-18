import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BourseRabais } from '../../entities';
import { CreateBourseRabaisDto } from './dto/create-bourse-rabais.dto';
import { UpdateBourseRabaisDto } from './dto/update-bourse-rabais.dto';

const BOURSE_RABAIS_RELATIONS = {
  inscription: { etudiant: true },
  motifRabais: true,
  utilisateur: true,
};

@Injectable()
export class BourseRabaisService {
  constructor(
    @InjectRepository(BourseRabais)
    private readonly bourseRabaisRepository: Repository<BourseRabais>,
  ) {}

  findAll() {
    return this.bourseRabaisRepository.find({
      relations: BOURSE_RABAIS_RELATIONS,
    });
  }

  findByInscription(inscriptionId: number) {
    return this.bourseRabaisRepository.find({
      where: { inscription: { id: inscriptionId } },
      relations: BOURSE_RABAIS_RELATIONS,
    });
  }

  async findOne(id: number) {
    const bourseRabais = await this.bourseRabaisRepository.findOne({
      where: { id },
      relations: BOURSE_RABAIS_RELATIONS,
    });
    if (!bourseRabais) throw new NotFoundException(`BourseRabais #${id} non trouvee`);
    return bourseRabais;
  }

  create(dto: CreateBourseRabaisDto, userId: number) {
    const bourseRabais = this.bourseRabaisRepository.create({
      type: dto.type,
      montant: dto.montant,
      observation: dto.observation,
      inscription: { id: dto.inscriptionId } as any,
      motifRabais: dto.motifRabaisId ? { id: dto.motifRabaisId } as any : undefined,
      utilisateur: { id: userId } as any,
    });
    return this.bourseRabaisRepository.save(bourseRabais);
  }

  async update(id: number, dto: UpdateBourseRabaisDto) {
    await this.findOne(id);
    const updateData: any = { ...dto };
    if (dto.inscriptionId) {
      updateData.inscription = { id: dto.inscriptionId };
      delete updateData.inscriptionId;
    }
    if (dto.motifRabaisId) {
      updateData.motifRabais = { id: dto.motifRabaisId };
      delete updateData.motifRabaisId;
    }
    await this.bourseRabaisRepository.update(id, updateData);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.bourseRabaisRepository.delete(id);
  }
}
