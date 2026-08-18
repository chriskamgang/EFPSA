import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { BanquesService } from './banques.service';
import { Banque } from '../../entities';

describe('BanquesService', () => {
  let service: BanquesService;
  let repository: jest.Mocked<Partial<Repository<Banque>>>;

  const mockBanque = { id: 1, code: 'BQ1', libelle: 'Banque Test' } as Banque;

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
        BanquesService,
        { provide: getRepositoryToken(Banque), useValue: repository },
      ],
    }).compile();

    service = module.get<BanquesService>(BanquesService);
  });

  describe('findAll', () => {
    it('should return an array of banques', async () => {
      repository.find.mockResolvedValue([mockBanque]);
      expect(await service.findAll()).toEqual([mockBanque]);
    });
  });

  describe('findOne', () => {
    it('should return a banque by id', async () => {
      repository.findOneBy.mockResolvedValue(mockBanque);
      expect(await service.findOne(1)).toEqual(mockBanque);
      expect(repository.findOneBy).toHaveBeenCalledWith({ id: 1 });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create and return a banque', async () => {
      const dto = { code: 'BQ1', libelle: 'Banque Test' };
      repository.create.mockReturnValue(mockBanque);
      repository.save.mockResolvedValue(mockBanque);
      expect(await service.create(dto as any)).toEqual(mockBanque);
    });
  });

  describe('update', () => {
    it('should update and return the banque', async () => {
      const dto = { libelle: 'Updated' };
      const updated = { ...mockBanque, ...dto };
      repository.findOneBy
        .mockResolvedValueOnce(mockBanque)
        .mockResolvedValueOnce(updated as Banque);
      repository.update.mockResolvedValue(undefined);
      expect(await service.update(1, dto as any)).toEqual(updated);
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.update(999, {} as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete the banque', async () => {
      repository.findOneBy.mockResolvedValue(mockBanque);
      repository.delete.mockResolvedValue({ affected: 1 } as any);
      expect(await service.remove(1)).toEqual({ affected: 1 });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    });
  });
});
