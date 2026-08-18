import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Etudiant } from '../../entities';
import { CreateEtudiantDto } from './dto/create-etudiant.dto';
import { UpdateEtudiantDto } from './dto/update-etudiant.dto';

@Injectable()
export class EtudiantsService {
  constructor(
    @InjectRepository(Etudiant)
    private readonly etudiantRepository: Repository<Etudiant>,
  ) {}

  findAll() {
    return this.etudiantRepository.find({
      relations: { regionOrigine: true, departementOrigine: true, examen: true, etatSante: true },
    });
  }

  async findOne(id: number) {
    const etudiant = await this.etudiantRepository.findOne({
      where: { id },
      relations: { regionOrigine: true, departementOrigine: true, examen: true, etatSante: true },
    });
    if (!etudiant) throw new NotFoundException(`Etudiant #${id} non trouve`);
    return etudiant;
  }

  search(query: string) {
    return this.etudiantRepository.find({
      where: [
        { nom: Like(`%${query}%`) },
        { prenom: Like(`%${query}%`) },
        { matricule: Like(`%${query}%`) },
        { nomPere: Like(`%${query}%`) },
        { nomMere: Like(`%${query}%`) },
      ],
      relations: { regionOrigine: true, departementOrigine: true, examen: true, etatSante: true },
    });
  }

  create(dto: CreateEtudiantDto) {
    const etudiant = this.etudiantRepository.create({
      matricule: dto.matricule,
      nom: dto.nom,
      prenom: dto.prenom,
      sexe: dto.sexe,
      dateNaissance: dto.dateNaissance ? new Date(dto.dateNaissance) : undefined,
      lieuNaissance: dto.lieuNaissance,
      domicile: dto.domicile,
      telephone: dto.telephone,
      langueVivante: dto.langueVivante,
      pays: dto.pays,
      email: dto.email,
      activiteProfessionnelle: dto.activiteProfessionnelle,
      entreprise: dto.entreprise,
      mention: dto.mention,
      numeroDiplome: dto.numeroDiplome,
      session: dto.session,
      dernierEtablissement: dto.dernierEtablissement,
      anneeObtentionDiplome: dto.anneeObtentionDiplome,
      nomPere: dto.nomPere,
      telPere: dto.telPere,
      nomMere: dto.nomMere,
      telMere: dto.telMere,
      nomPersonneContact: dto.nomPersonneContact,
      telPersonneContact: dto.telPersonneContact,
      regionOrigine: dto.regionOrigineId ? { id: dto.regionOrigineId } as any : undefined,
      departementOrigine: dto.departementOrigineId ? { id: dto.departementOrigineId } as any : undefined,
      examen: dto.examenId ? { id: dto.examenId } as any : undefined,
      etatSante: dto.etatSanteId ? { id: dto.etatSanteId } as any : undefined,
    });
    return this.etudiantRepository.save(etudiant);
  }

  async update(id: number, dto: UpdateEtudiantDto) {
    await this.findOne(id);
    const updateData: any = { ...dto };
    if (dto.dateNaissance) {
      updateData.dateNaissance = new Date(dto.dateNaissance);
    }
    if (dto.regionOrigineId) {
      updateData.regionOrigine = { id: dto.regionOrigineId };
      delete updateData.regionOrigineId;
    }
    if (dto.departementOrigineId) {
      updateData.departementOrigine = { id: dto.departementOrigineId };
      delete updateData.departementOrigineId;
    }
    if (dto.examenId) {
      updateData.examen = { id: dto.examenId };
      delete updateData.examenId;
    }
    if (dto.etatSanteId) {
      updateData.etatSante = { id: dto.etatSanteId };
      delete updateData.etatSanteId;
    }
    await this.etudiantRepository.update(id, updateData);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.etudiantRepository.delete(id);
  }
}
