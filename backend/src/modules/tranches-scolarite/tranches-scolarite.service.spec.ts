import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { TranchesScolariteService } from './tranches-scolarite.service';
import { TrancheScolarite } from '../../entities';

describe('TranchesScolariteService', () => {
  let service: TranchesScolariteService;
  let repository: jest.Mocked<Partial<Repository<TrancheScolarite>>>;

  const mockTranche = {
    id: 1,
    code: 'T1',
    libelle: 'Tranche 1',
    niveau: 1,
    periode: 'S1',
    montant: 100000,
    dateEcheance: new Date('2026-01-15'),
    specialite: { id: 1 },
    anneeAcademique: { id: 1 },
  } as any as TrancheScolarite;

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
        TranchesScolariteService,
        { provide: getRepositoryToken(TrancheScolarite), useValue: repository },
      ],
    }).compile();

    service = module.get<TranchesScolariteService>(TranchesScolariteService);
  });

  describe('findAll', () => {
    it('should return tranches with relations', async () => {
      repository.find.mockResolvedValue([mockTranche]);
      const result = await service.findAll();
      expect(result).toEqual([mockTranche]);
      expect(repository.find).toHaveBeenCalledWith({
        relations: { specialite: true, anneeAcademique: true },
      });
    });
  });

  describe('findOne', () => {
    it('should return a tranche with relations', async () => {
      repository.findOne.mockResolvedValue(mockTranche);
      const result = await service.findOne(1);
      expect(result).toEqual(mockTranche);
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: { specialite: true, anneeAcademique: true },
      });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOne.mockResolvedValue(null);
      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('filter', () => {
    it('should filter by specialiteId', async () => {
      repository.find.mockResolvedValue([mockTranche]);
      await service.filter(1, undefined, undefined);
      expect(repository.find).toHaveBeenCalledWith({
        where: { specialite: { id: 1 } },
        relations: { specialite: true, anneeAcademique: true },
      });
    });

    it('should filter by niveau', async () => {
      repository.find.mockResolvedValue([mockTranche]);
      await service.filter(undefined, 1, undefined);
      expect(repository.find).toHaveBeenCalledWith({
        where: { niveau: 1 },
        relations: { specialite: true, anneeAcademique: true },
      });
    });

    it('should filter by periode', async () => {
      repository.find.mockResolvedValue([mockTranche]);
      await service.filter(undefined, undefined, 'S1');
      expect(repository.find).toHaveBeenCalledWith({
        where: { periode: 'S1' },
        relations: { specialite: true, anneeAcademique: true },
      });
    });

    it('should filter by multiple criteria', async () => {
      repository.find.mockResolvedValue([mockTranche]);
      await service.filter(1, 2, 'S1');
      expect(repository.find).toHaveBeenCalledWith({
        where: { specialite: { id: 1 }, niveau: 2, periode: 'S1' },
        relations: { specialite: true, anneeAcademique: true },
      });
    });

    it('should return all when no filters provided', async () => {
      repository.find.mockResolvedValue([mockTranche]);
      await service.filter(undefined, undefined, undefined);
      expect(repository.find).toHaveBeenCalledWith({
        where: {},
        relations: { specialite: true, anneeAcademique: true },
      });
    });
  });

  describe('create', () => {
    it('should create with relation ids mapped to objects', async () => {
      const dto = {
        code: 'T1',
        libelle: 'Tranche 1',
        niveau: 1,
        periode: 'S1',
        montant: 100000,
        dateEcheance: '2026-01-15',
        specialiteId: 1,
        anneeAcademiqueId: 1,
      };
      repository.create.mockReturnValue(mockTranche);
      repository.save.mockResolvedValue(mockTranche);

      const result = await service.create(dto as any);
      expect(repository.create).toHaveBeenCalledWith({
        code: 'T1',
        libelle: 'Tranche 1',
        niveau: 1,
        periode: 'S1',
        montant: 100000,
        dateEcheance: '2026-01-15',
        specialite: { id: 1 },
        anneeAcademique: { id: 1 },
      });
      expect(result).toEqual(mockTranche);
    });
  });

  describe('update', () => {
    it('should update and return the tranche', async () => {
      const dto = { libelle: 'Updated', specialiteId: 2 };
      repository.findOne
        .mockResolvedValueOnce(mockTranche)
        .mockResolvedValueOnce({ ...mockTranche, libelle: 'Updated' } as TrancheScolarite);
      repository.update.mockResolvedValue(undefined);

      const result = await service.update(1, dto as any);
      expect(repository.update).toHaveBeenCalledWith(1, {
        libelle: 'Updated',
        specialite: { id: 2 },
      });
      expect(result).toHaveProperty('libelle', 'Updated');
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOne.mockResolvedValue(null);
      await expect(service.update(999, {} as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete the tranche', async () => {
      repository.findOne.mockResolvedValue(mockTranche);
      repository.delete.mockResolvedValue({ affected: 1 } as any);
      expect(await service.remove(1)).toEqual({ affected: 1 });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOne.mockResolvedValue(null);
      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    });
  });
});
