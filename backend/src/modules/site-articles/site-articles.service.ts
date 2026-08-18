import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SiteArticle } from '../../entities';

@Injectable()
export class SiteArticlesService {
  constructor(
    @InjectRepository(SiteArticle)
    private readonly siteArticleRepository: Repository<SiteArticle>,
  ) {}

  findAllPublished() {
    return this.siteArticleRepository.find({
      where: { publie: true },
      order: { datePublication: 'DESC' },
    });
  }

  findAll() {
    return this.siteArticleRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number) {
    const article = await this.siteArticleRepository.findOneBy({ id });
    if (!article) throw new NotFoundException(`SiteArticle #${id} non trouve`);
    return article;
  }

  create(dto: Partial<SiteArticle>) {
    const article = this.siteArticleRepository.create(dto);
    return this.siteArticleRepository.save(article);
  }

  async update(id: number, dto: Partial<SiteArticle>) {
    await this.findOne(id);
    await this.siteArticleRepository.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.siteArticleRepository.delete(id);
  }
}
