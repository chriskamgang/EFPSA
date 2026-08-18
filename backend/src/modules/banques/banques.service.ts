import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Banque } from '../../entities';
import { CreateBanqueDto } from './dto/create-banque.dto';
import { UpdateBanqueDto } from './dto/update-banque.dto';

@Injectable()
export class BanquesService {
  constructor(
    @InjectRepository(Banque)
    private readonly banqueRepository: Repository<Banque>,
  ) {}

  findAll() {
    return this.banqueRepository.find();
  }

  async findOne(id: number) {
    const banque = await this.banqueRepository.findOneBy({ id });
    if (!banque) throw new NotFoundException(`Banque #${id} non trouvee`);
    return banque;
  }

  create(dto: CreateBanqueDto) {
    const banque = this.banqueRepository.create(dto);
    return this.banqueRepository.save(banque);
  }

  async update(id: number, dto: UpdateBanqueDto) {
    await this.findOne(id);
    await this.banqueRepository.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.banqueRepository.delete(id);
  }
}
