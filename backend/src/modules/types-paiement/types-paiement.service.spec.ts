import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { TypesPaiementService } from './types-paiement.service';
import { TypePaiement } from '../../entities';

describe('TypesPaiementService', () => {
  let service: TypesPaiementService;
  let repository: jest.Mocked<Partial<Repository<TypePaiement>>>;

  const mockTypePaiement = { id: 1, code: 'ESP', libelle: 'Especes' } as TypePaiement;

  beforeEach(async () => {
    repository = {
      find: jest.fn(),
      findOneBy: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TypesPaiementService,
        { provide: getRepositoryToken(TypePaiement), useValue: repository },
      ],
    }).compile();

    service = module.get<TypesPaiementService>(TypesPaiementService);
  });

  describe('findAll', () => {
    it('should return an array of types paiement', async () => {
      repository.find.mockResolvedValue([mockTypePaiement]);
      expect(await service.findAll()).toEqual([mockTypePaiement]);
    });
  });

  describe('findOne', () => {
    it('should return a type paiement by id', async () => {
      repository.findOneBy.mockResolvedValue(mockTypePaiement);
      expect(await service.findOne(1)).toEqual(mockTypePaiement);
      expect(repository.findOneBy).toHaveBeenCalledWith({ id: 1 });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create and return a type paiement', async () => {
      const dto = { code: 'ESP', libelle: 'Especes' };
      repository.create.mockReturnValue(mockTypePaiement);
      repository.save.mockResolvedValue(mockTypePaiement);
      expect(await service.create(dto as any)).toEqual(mockTypePaiement);
    });
  });

  describe('update', () => {
    it('should update and return the type paiement', async () => {
      const dto = { libelle: 'Updated' };
      const updated = { ...mockTypePaiement, ...dto };
      repository.findOneBy
        .mockResolvedValueOnce(mockTypePaiement)
        .mockResolvedValueOnce(updated as TypePaiement);
      repository.update.mockResolvedValue(undefined);
      expect(await service.update(1, dto as any)).toEqual(updated);
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.update(999, {} as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete the type paiement', async () => {
      repository.findOneBy.mockResolvedValue(mockTypePaiement);
      repository.delete.mockResolvedValue({ affected: 1 } as any);
      expect(await service.remove(1)).toEqual({ affected: 1 });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    });
  });
});
