import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SiteTeamMember } from '../../entities';

@Injectable()
export class SiteTeamService {
  constructor(
    @InjectRepository(SiteTeamMember)
    private readonly siteTeamMemberRepository: Repository<SiteTeamMember>,
  ) {}

  findAllActive() {
    return this.siteTeamMemberRepository.find({
      where: { actif: true },
      order: { ordre: 'ASC' },
    });
  }

  findAll() {
    return this.siteTeamMemberRepository.find({
      order: { ordre: 'ASC' },
    });
  }

  async findOne(id: number) {
    const member = await this.siteTeamMemberRepository.findOneBy({ id });
    if (!member) throw new NotFoundException(`SiteTeamMember #${id} non trouve`);
    return member;
  }

  create(dto: Partial<SiteTeamMember>) {
    const member = this.siteTeamMemberRepository.create(dto);
    return this.siteTeamMemberRepository.save(member);
  }

  async update(id: number, dto: Partial<SiteTeamMember>) {
    await this.findOne(id);
    await this.siteTeamMemberRepository.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.siteTeamMemberRepository.delete(id);
  }
}
