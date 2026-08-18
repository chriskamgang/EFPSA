import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { SpecialitesService } from './specialites.service';
import { Specialite } from '../../entities';

describe('SpecialitesService', () => {
  let service: SpecialitesService;
  let repository: jest.Mocked<Partial<Repository<Specialite>>>;

  const mockSpecialite = {
    id: 1,
    code: 'GL',
    libelle: 'Genie Logiciel',
    filiere: { id: 1 },
    etablissement: { id: 1 },
    anneeAcademique: { id: 1 },
  } as any as Specialite;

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
        SpecialitesService,
        { provide: getRepositoryToken(Specialite), useValue: repository },
      ],
    }).compile();

    service = module.get<SpecialitesService>(SpecialitesService);
  });

  describe('findAll', () => {
    it('should return specialites with relations', async () => {
      repository.find.mockResolvedValue([mockSpecialite]);
      const result = await service.findAll();
      expect(result).toEqual([mockSpecialite]);
      expect(repository.find).toHaveBeenCalledWith({
        relations: { filiere: true, etablissement: true, anneeAcademique: true },
      });
    });
  });

  describe('findOne', () => {
    it('should return a specialite with relations', async () => {
      repository.findOne.mockResolvedValue(mockSpecialite);
      const result = await service.findOne(1);
      expect(result).toEqual(mockSpecialite);
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: { filiere: true, etablissement: true, anneeAcademique: true },
      });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOne.mockResolvedValue(null);
      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create with relation ids mapped to objects', async () => {
      const dto = { code: 'GL', libelle: 'Genie Logiciel', filiereId: 1, etablissementId: 1, anneeAcademiqueId: 1 };
      repository.create.mockReturnValue(mockSpecialite);
      repository.save.mockResolvedValue(mockSpecialite);

      const result = await service.create(dto as any);
      expect(repository.create).toHaveBeenCalledWith({
        code: 'GL',
        libelle: 'Genie Logiciel',
        filiere: { id: 1 },
        etablissement: { id: 1 },
        anneeAcademique: { id: 1 },
      });
      expect(result).toEqual(mockSpecialite);
    });
  });

  describe('update', () => {
    it('should update and return the specialite', async () => {
      const dto = { libelle: 'Updated', filiereId: 2 };
      repository.findOne
        .mockResolvedValueOnce(mockSpecialite)
        .mockResolvedValueOnce({ ...mockSpecialite, libelle: 'Updated' } as Specialite);
      repository.update.mockResolvedValue(undefined);

      const result = await service.update(1, dto as any);
      expect(repository.update).toHaveBeenCalledWith(1, {
        libelle: 'Updated',
        filiere: { id: 2 },
      });
      expect(result).toHaveProperty('libelle', 'Updated');
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOne.mockResolvedValue(null);
      await expect(service.update(999, {} as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete the specialite', async () => {
      repository.findOne.mockResolvedValue(mockSpecialite);
      repository.delete.mockResolvedValue({ affected: 1 } as any);
      expect(await service.remove(1)).toEqual({ affected: 1 });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOne.mockResolvedValue(null);
      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    });
  });
});
