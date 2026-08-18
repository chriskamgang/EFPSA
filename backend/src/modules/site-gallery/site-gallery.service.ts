import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SiteGallery } from '../../entities';

@Injectable()
export class SiteGalleryService {
  constructor(
    @InjectRepository(SiteGallery)
    private readonly siteGalleryRepository: Repository<SiteGallery>,
  ) {}

  findAllActive() {
    return this.siteGalleryRepository.find({
      where: { actif: true },
      order: { ordre: 'ASC' },
    });
  }

  findAll() {
    return this.siteGalleryRepository.find({
      order: { ordre: 'ASC' },
    });
  }

  findByCategorie(categorie: string) {
    return this.siteGalleryRepository.find({
      where: { categorie, actif: true },
      order: { ordre: 'ASC' },
    });
  }

  async findOne(id: number) {
    const item = await this.siteGalleryRepository.findOneBy({ id });
    if (!item) throw new NotFoundException(`SiteGallery #${id} non trouve`);
    return item;
  }

  create(dto: Partial<SiteGallery>) {
    const item = this.siteGalleryRepository.create(dto);
    return this.siteGalleryRepository.save(item);
  }

  async update(id: number, dto: Partial<SiteGallery>) {
    await this.findOne(id);
    await this.siteGalleryRepository.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.siteGalleryRepository.delete(id);
  }
}
