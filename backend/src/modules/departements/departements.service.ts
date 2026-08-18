import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Departement } from '../../entities';
import { CreateDepartementDto } from './dto/create-departement.dto';
import { UpdateDepartementDto } from './dto/update-departement.dto';

@Injectable()
export class DepartementsService {
  constructor(
    @InjectRepository(Departement)
    private readonly departementRepository: Repository<Departement>,
  ) {}

  findAll() {
    return this.departementRepository.find({
      relations: { region: true },
    });
  }

  async findOne(id: number) {
    const departement = await this.departementRepository.findOne({
      where: { id },
      relations: { region: true },
    });
    if (!departement) throw new NotFoundException(`Departement #${id} non trouve`);
    return departement;
  }

  create(dto: CreateDepartementDto) {
    const departement = this.departementRepository.create({
      code: dto.code,
      nom: dto.nom,
      region: { id: dto.regionId },
    });
    return this.departementRepository.save(departement);
  }

  async update(id: number, dto: UpdateDepartementDto) {
    await this.findOne(id);
    const updateData: any = { ...dto };
    if (dto.regionId) {
      updateData.region = { id: dto.regionId };
      delete updateData.regionId;
    }
    await this.departementRepository.update(id, updateData);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.departementRepository.delete(id);
  }
}
