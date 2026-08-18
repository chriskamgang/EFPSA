import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { UtilisateursService } from './utilisateurs.service';
import { Utilisateur } from '../../entities';

jest.mock('bcrypt');

describe('UtilisateursService', () => {
  let service: UtilisateursService;
  let repository: jest.Mocked<Partial<Repository<Utilisateur>>>;

  const mockUser = {
    id: 1,
    compte: 'admin',
    motDePasse: 'hashedpassword',
    nom: 'Admin',
    prenom: 'User',
    role: 'admin',
    actif: true,
    etablissement: null,
  } as any as Utilisateur;

  const sanitizedUser = {
    id: 1,
    compte: 'admin',
    nom: 'Admin',
    prenom: 'User',
    role: 'admin',
    actif: true,
    etablissement: null,
  };

  beforeEach(async () => {
    repository = {
      find: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UtilisateursService,
        { provide: getRepositoryToken(Utilisateur), useValue: repository },
      ],
    }).compile();

    service = module.get<UtilisateursService>(UtilisateursService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should return sanitized users (without motDePasse)', async () => {
      repository.find.mockResolvedValue([mockUser]);
      const result = await service.findAll();
      expect(result).toHaveLength(1);
      expect(result[0]).not.toHaveProperty('motDePasse');
      expect(result[0]).toHaveProperty('compte', 'admin');
      expect(repository.find).toHaveBeenCalledWith({
        relations: { etablissement: true },
      });
    });
  });

  describe('findOne', () => {
    it('should return a sanitized user', async () => {
      repository.findOne.mockResolvedValue(mockUser);
      const result = await service.findOne(1);
      expect(result).not.toHaveProperty('motDePasse');
      expect(result).toHaveProperty('id', 1);
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: { etablissement: true },
      });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOne.mockResolvedValue(null);
      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should hash password and return sanitized user', async () => {
      const dto = {
        compte: 'admin',
        motDePasse: 'plaintext',
        nom: 'Admin',
        prenom: 'User',
        role: 'admin',
        actif: true,
        etablissementId: 1,
      };
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedpassword');
      repository.create.mockReturnValue(mockUser);
      repository.save.mockResolvedValue(mockUser);

      const result = await service.create(dto as any);

      expect(bcrypt.hash).toHaveBeenCalledWith('plaintext', 10);
      expect(repository.create).toHaveBeenCalledWith({
        compte: 'admin',
        motDePasse: 'hashedpassword',
        nom: 'Admin',
        prenom: 'User',
        role: 'admin',
        actif: true,
        etablissement: { id: 1 },
      });
      expect(result).not.toHaveProperty('motDePasse');
    });

    it('should handle create without etablissementId', async () => {
      const dto = {
        compte: 'admin',
        motDePasse: 'plaintext',
        nom: 'Admin',
        prenom: 'User',
        role: 'admin',
        actif: true,
      };
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedpassword');
      repository.create.mockReturnValue(mockUser);
      repository.save.mockResolvedValue(mockUser);

      await service.create(dto as any);

      expect(repository.create).toHaveBeenCalledWith({
        compte: 'admin',
        motDePasse: 'hashedpassword',
        nom: 'Admin',
        prenom: 'User',
        role: 'admin',
        actif: true,
        etablissement: undefined,
      });
    });
  });

  describe('update', () => {
    it('should hash password when provided', async () => {
      const dto = { motDePasse: 'newpassword', etablissementId: 2 };
      (bcrypt.hash as jest.Mock).mockResolvedValue('newhashed');
      repository.findOne
        .mockResolvedValueOnce(mockUser) // findOne check
        .mockResolvedValueOnce(mockUser); // return after update
      repository.update.mockResolvedValue(undefined);

      await service.update(1, dto as any);

      expect(bcrypt.hash).toHaveBeenCalledWith('newpassword', 10);
      expect(repository.update).toHaveBeenCalledWith(1, {
        motDePasse: 'newhashed',
        etablissement: { id: 2 },
      });
    });

    it('should not hash password when not provided', async () => {
      const dto = { nom: 'Updated' };
      repository.findOne
        .mockResolvedValueOnce(mockUser)
        .mockResolvedValueOnce({ ...mockUser, nom: 'Updated' } as Utilisateur);
      repository.update.mockResolvedValue(undefined);

      await service.update(1, dto as any);

      expect(bcrypt.hash).not.toHaveBeenCalled();
      expect(repository.update).toHaveBeenCalledWith(1, { nom: 'Updated' });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOne.mockResolvedValue(null);
      await expect(service.update(999, {} as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete the utilisateur', async () => {
      repository.findOne.mockResolvedValue(mockUser);
      repository.delete.mockResolvedValue({ affected: 1 } as any);
      expect(await service.remove(1)).toEqual({ affected: 1 });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOne.mockResolvedValue(null);
      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    });
  });
});
