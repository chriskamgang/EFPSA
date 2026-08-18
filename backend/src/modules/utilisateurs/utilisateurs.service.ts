import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Utilisateur } from '../../entities';
import { CreateUtilisateurDto } from './dto/create-utilisateur.dto';
import { UpdateUtilisateurDto } from './dto/update-utilisateur.dto';

@Injectable()
export class UtilisateursService {
  constructor(
    @InjectRepository(Utilisateur)
    private readonly utilisateurRepository: Repository<Utilisateur>,
  ) {}

  async findAll() {
    const utilisateurs = await this.utilisateurRepository.find({
      relations: { etablissement: true },
    });
    return utilisateurs.map((u) => this.sanitize(u));
  }

  async findOne(id: number) {
    const utilisateur = await this.utilisateurRepository.findOne({
      where: { id },
      relations: { etablissement: true },
    });
    if (!utilisateur) throw new NotFoundException(`Utilisateur #${id} non trouve`);
    return this.sanitize(utilisateur);
  }

  async create(dto: CreateUtilisateurDto) {
    const hashedPassword = await bcrypt.hash(dto.motDePasse, 10);
    const utilisateur = this.utilisateurRepository.create({
      compte: dto.compte,
      motDePasse: hashedPassword,
      nom: dto.nom,
      prenom: dto.prenom,
      role: dto.role,
      actif: dto.actif,
      etablissement: dto.etablissementId ? { id: dto.etablissementId } : undefined,
    });
    const saved = await this.utilisateurRepository.save(utilisateur);
    return this.sanitize(saved);
  }

  async update(id: number, dto: UpdateUtilisateurDto) {
    await this.findOne(id);
    const updateData: any = { ...dto };
    if (dto.motDePasse) {
      updateData.motDePasse = await bcrypt.hash(dto.motDePasse, 10);
    }
    if (dto.etablissementId) {
      updateData.etablissement = { id: dto.etablissementId };
      delete updateData.etablissementId;
    }
    await this.utilisateurRepository.update(id, updateData);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.utilisateurRepository.delete(id);
  }

  private sanitize(utilisateur: Utilisateur) {
    const { motDePasse, ...result } = utilisateur;
    return result;
  }
}
