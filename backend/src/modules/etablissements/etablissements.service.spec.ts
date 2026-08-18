import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { EtablissementsService } from './etablissements.service';
import { Etablissement } from '../../entities';

describe('EtablissementsService', () => {
  let service: EtablissementsService;
  let repository: jest.Mocked<Partial<Repository<Etablissement>>>;

  const mockEtablissement = { id: 1, code: 'ETB1', nom: 'Etablissement Test' } as Etablissement;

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
        EtablissementsService,
        { provide: getRepositoryToken(Etablissement), useValue: repository },
      ],
    }).compile();

    service = module.get<EtablissementsService>(EtablissementsService);
  });

  describe('findAll', () => {
    it('should return an array of etablissements', async () => {
      repository.find.mockResolvedValue([mockEtablissement]);
      expect(await service.findAll()).toEqual([mockEtablissement]);
    });
  });

  describe('findOne', () => {
    it('should return an etablissement by id', async () => {
      repository.findOneBy.mockResolvedValue(mockEtablissement);
      expect(await service.findOne(1)).toEqual(mockEtablissement);
      expect(repository.findOneBy).toHaveBeenCalledWith({ id: 1 });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create and return an etablissement', async () => {
      const dto = { code: 'ETB1', nom: 'Etablissement Test' };
      repository.create.mockReturnValue(mockEtablissement);
      repository.save.mockResolvedValue(mockEtablissement);
      expect(await service.create(dto as any)).toEqual(mockEtablissement);
    });
  });

  describe('update', () => {
    it('should update and return the etablissement', async () => {
      const dto = { nom: 'Updated' };
      const updated = { ...mockEtablissement, ...dto };
      repository.findOneBy
        .mockResolvedValueOnce(mockEtablissement)
        .mockResolvedValueOnce(updated as Etablissement);
      repository.update.mockResolvedValue(undefined);
      expect(await service.update(1, dto as any)).toEqual(updated);
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.update(999, {} as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete the etablissement', async () => {
      repository.findOneBy.mockResolvedValue(mockEtablissement);
      repository.delete.mockResolvedValue({ affected: 1 } as any);
      expect(await service.remove(1)).toEqual({ affected: 1 });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    });
  });
});
