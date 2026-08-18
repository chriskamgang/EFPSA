import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Utilisateur } from '../entities/utilisateur.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Utilisateur)
    private utilisateurRepository: Repository<Utilisateur>,
    private jwtService: JwtService,
  ) {}

  async validateUser(compte: string, motDePasse: string): Promise<any> {
    const user = await this.utilisateurRepository.findOne({
      where: { compte },
      relations: { etablissement: true },
    });

    if (!user) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(motDePasse, user.motDePasse);
    if (!isPasswordValid) {
      return null;
    }

    if (!user.actif) {
      throw new UnauthorizedException('Compte desactive');
    }

    const { motDePasse: _, ...result } = user;
    return result;
  }

  async login(user: any) {
    const payload = { sub: user.id, compte: user.compte, role: user.role };
    return {
      access_token: this.jwtService.sign(payload),
      user,
    };
  }

  async getProfile(userId: number) {
    const user = await this.utilisateurRepository.findOne({
      where: { id: userId },
      relations: { etablissement: true },
    });

    if (!user) {
      throw new UnauthorizedException('Utilisateur non trouve');
    }

    const { motDePasse: _, ...result } = user;
    return result;
  }
}
