import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SiteContent } from '../../entities';

@Injectable()
export class SiteContentService {
  constructor(
    @InjectRepository(SiteContent)
    private readonly siteContentRepository: Repository<SiteContent>,
  ) {}

  findAll() {
    return this.siteContentRepository.find();
  }

  findByPage(pageKey: string) {
    return this.siteContentRepository.find({ where: { pageKey } });
  }

  async findOne(id: number) {
    const content = await this.siteContentRepository.findOneBy({ id });
    if (!content) throw new NotFoundException(`SiteContent #${id} non trouve`);
    return content;
  }

  create(dto: Partial<SiteContent>) {
    const content = this.siteContentRepository.create(dto);
    return this.siteContentRepository.save(content);
  }

  async update(id: number, dto: Partial<SiteContent>) {
    await this.findOne(id);
    await this.siteContentRepository.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.siteContentRepository.delete(id);
  }
}
