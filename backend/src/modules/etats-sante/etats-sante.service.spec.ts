import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { EtatsSanteService } from './etats-sante.service';
import { EtatSante } from '../../entities';

describe('EtatsSanteService', () => {
  let service: EtatsSanteService;
  let repository: jest.Mocked<Partial<Repository<EtatSante>>>;

  const mockEtatSante = { id: 1, code: 'APT', libelle: 'Apte' } as EtatSante;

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
        EtatsSanteService,
        { provide: getRepositoryToken(EtatSante), useValue: repository },
      ],
    }).compile();

    service = module.get<EtatsSanteService>(EtatsSanteService);
  });

  describe('findAll', () => {
    it('should return an array of etats sante', async () => {
      repository.find.mockResolvedValue([mockEtatSante]);
      expect(await service.findAll()).toEqual([mockEtatSante]);
    });
  });

  describe('findOne', () => {
    it('should return an etat sante by id', async () => {
      repository.findOneBy.mockResolvedValue(mockEtatSante);
      expect(await service.findOne(1)).toEqual(mockEtatSante);
      expect(repository.findOneBy).toHaveBeenCalledWith({ id: 1 });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create and return an etat sante', async () => {
      const dto = { code: 'APT', libelle: 'Apte' };
      repository.create.mockReturnValue(mockEtatSante);
      repository.save.mockResolvedValue(mockEtatSante);
      expect(await service.create(dto as any)).toEqual(mockEtatSante);
    });
  });

  describe('update', () => {
    it('should update and return the etat sante', async () => {
      const dto = { libelle: 'Updated' };
      const updated = { ...mockEtatSante, ...dto };
      repository.findOneBy
        .mockResolvedValueOnce(mockEtatSante)
        .mockResolvedValueOnce(updated as EtatSante);
      repository.update.mockResolvedValue(undefined);
      expect(await service.update(1, dto as any)).toEqual(updated);
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.update(999, {} as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete the etat sante', async () => {
      repository.findOneBy.mockResolvedValue(mockEtatSante);
      repository.delete.mockResolvedValue({ affected: 1 } as any);
      expect(await service.remove(1)).toEqual({ affected: 1 });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    });
  });
});
