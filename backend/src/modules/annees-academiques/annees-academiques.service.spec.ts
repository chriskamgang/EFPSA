import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { AnneesAcademiquesService } from './annees-academiques.service';
import { AnneeAcademique } from '../../entities';

describe('AnneesAcademiquesService', () => {
  let service: AnneesAcademiquesService;
  let repository: jest.Mocked<Partial<Repository<AnneeAcademique>>>;

  const mockAnnee = {
    id: 1,
    code: '2025-2026',
    libelle: 'Annee 2025-2026',
    estActive: false,
  } as AnneeAcademique;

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
        AnneesAcademiquesService,
        { provide: getRepositoryToken(AnneeAcademique), useValue: repository },
      ],
    }).compile();

    service = module.get<AnneesAcademiquesService>(AnneesAcademiquesService);
  });

  describe('findAll', () => {
    it('should return an array of annees academiques', async () => {
      repository.find.mockResolvedValue([mockAnnee]);
      expect(await service.findAll()).toEqual([mockAnnee]);
    });
  });

  describe('findOne', () => {
    it('should return an annee academique by id', async () => {
      repository.findOneBy.mockResolvedValue(mockAnnee);
      expect(await service.findOne(1)).toEqual(mockAnnee);
      expect(repository.findOneBy).toHaveBeenCalledWith({ id: 1 });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create and return an annee academique', async () => {
      const dto = { code: '2025-2026', libelle: 'Annee 2025-2026' };
      repository.create.mockReturnValue(mockAnnee);
      repository.save.mockResolvedValue(mockAnnee);
      expect(await service.create(dto as any)).toEqual(mockAnnee);
    });
  });

  describe('update', () => {
    it('should update and return the annee academique', async () => {
      const dto = { libelle: 'Updated' };
      const updated = { ...mockAnnee, ...dto };
      repository.findOneBy
        .mockResolvedValueOnce(mockAnnee)
        .mockResolvedValueOnce(updated as AnneeAcademique);
      repository.update.mockResolvedValue(undefined);
      expect(await service.update(1, dto as any)).toEqual(updated);
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.update(999, {} as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete the annee academique', async () => {
      repository.findOneBy.mockResolvedValue(mockAnnee);
      repository.delete.mockResolvedValue({ affected: 1 } as any);
      expect(await service.remove(1)).toEqual({ affected: 1 });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('activer', () => {
    it('should deactivate all and activate the specified one', async () => {
      const activated = { ...mockAnnee, estActive: true };
      repository.findOneBy
        .mockResolvedValueOnce(mockAnnee) // findOne check
        .mockResolvedValueOnce(activated as AnneeAcademique); // return after activation
      repository.update.mockResolvedValue(undefined);

      const result = await service.activer(1);

      expect(repository.update).toHaveBeenCalledWith({}, { estActive: false });
      expect(repository.update).toHaveBeenCalledWith(1, { estActive: true });
      expect(result).toEqual(activated);
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.activer(999)).rejects.toThrow(NotFoundException);
    });
  });
});
