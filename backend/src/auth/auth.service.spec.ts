import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { Utilisateur } from '../entities/utilisateur.entity';

jest.mock('bcrypt');

describe('AuthService', () => {
  let service: AuthService;
  let repository: jest.Mocked<Partial<Repository<Utilisateur>>>;
  let jwtService: jest.Mocked<Partial<JwtService>>;

  const mockUser: Utilisateur = {
    id: 1,
    compte: 'admin',
    motDePasse: 'hashedpassword',
    nom: 'Admin',
    prenom: 'User',
    role: 'admin' as any,
    actif: true,
    etablissement: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as Utilisateur;

  beforeEach(async () => {
    repository = {
      findOne: jest.fn(),
    };

    jwtService = {
      sign: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(Utilisateur), useValue: repository },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('validateUser', () => {
    it('should return user data without password when credentials are valid', async () => {
      repository.findOne.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await service.validateUser('admin', 'password');

      expect(repository.findOne).toHaveBeenCalledWith({
        where: { compte: 'admin' },
        relations: { etablissement: true },
      });
      expect(bcrypt.compare).toHaveBeenCalledWith('password', 'hashedpassword');
      expect(result).not.toHaveProperty('motDePasse');
      expect(result).toHaveProperty('id', 1);
      expect(result).toHaveProperty('compte', 'admin');
    });

    it('should return null when user is not found', async () => {
      repository.findOne.mockResolvedValue(null);

      const result = await service.validateUser('unknown', 'password');

      expect(result).toBeNull();
    });

    it('should return null when password is invalid', async () => {
      repository.findOne.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      const result = await service.validateUser('admin', 'wrongpassword');

      expect(result).toBeNull();
    });

    it('should throw UnauthorizedException when account is deactivated', async () => {
      const inactiveUser = { ...mockUser, actif: false };
      repository.findOne.mockResolvedValue(inactiveUser as Utilisateur);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      await expect(service.validateUser('admin', 'password')).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(service.validateUser('admin', 'password')).rejects.toThrow(
        'Compte desactive',
      );
    });
  });

  describe('login', () => {
    it('should return access_token and user', async () => {
      const user = { id: 1, compte: 'admin', role: 'admin' };
      jwtService.sign.mockReturnValue('jwt-token');

      const result = await service.login(user);

      expect(jwtService.sign).toHaveBeenCalledWith({
        sub: 1,
        compte: 'admin',
        role: 'admin',
      });
      expect(result).toEqual({
        access_token: 'jwt-token',
        user,
      });
    });
  });

  describe('getProfile', () => {
    it('should return user without password', async () => {
      repository.findOne.mockResolvedValue(mockUser);

      const result = await service.getProfile(1);

      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: { etablissement: true },
      });
      expect(result).not.toHaveProperty('motDePasse');
      expect(result).toHaveProperty('id', 1);
    });

    it('should throw UnauthorizedException when user not found', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.getProfile(999)).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(service.getProfile(999)).rejects.toThrow(
        'Utilisateur non trouve',
      );
    });
  });
});
