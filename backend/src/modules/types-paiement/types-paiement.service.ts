import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TypePaiement } from '../../entities';
import { CreateTypePaiementDto } from './dto/create-type-paiement.dto';
import { UpdateTypePaiementDto } from './dto/update-type-paiement.dto';

@Injectable()
export class TypesPaiementService {
  constructor(
    @InjectRepository(TypePaiement)
    private readonly typePaiementRepository: Repository<TypePaiement>,
  ) {}

  findAll() {
    return this.typePaiementRepository.find();
  }

  async findOne(id: number) {
    const typePaiement = await this.typePaiementRepository.findOneBy({ id });
    if (!typePaiement) throw new NotFoundException(`TypePaiement #${id} non trouve`);
    return typePaiement;
  }

  create(dto: CreateTypePaiementDto) {
    const typePaiement = this.typePaiementRepository.create(dto);
    return this.typePaiementRepository.save(typePaiement);
  }

  async update(id: number, dto: UpdateTypePaiementDto) {
    await this.findOne(id);
    await this.typePaiementRepository.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.typePaiementRepository.delete(id);
  }
}
