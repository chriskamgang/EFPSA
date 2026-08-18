import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { FilieresService } from './filieres.service';
import { Filiere } from '../../entities';

describe('FilieresService', () => {
  let service: FilieresService;
  let repository: jest.Mocked<Partial<Repository<Filiere>>>;

  const mockFiliere = { id: 1, code: 'INF', libelle: 'Informatique' } as Filiere;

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
        FilieresService,
        { provide: getRepositoryToken(Filiere), useValue: repository },
      ],
    }).compile();

    service = module.get<FilieresService>(FilieresService);
  });

  describe('findAll', () => {
    it('should return an array of filieres', async () => {
      repository.find.mockResolvedValue([mockFiliere]);
      const result = await service.findAll();
      expect(result).toEqual([mockFiliere]);
      expect(repository.find).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a filiere by id', async () => {
      repository.findOneBy.mockResolvedValue(mockFiliere);
      const result = await service.findOne(1);
      expect(result).toEqual(mockFiliere);
      expect(repository.findOneBy).toHaveBeenCalledWith({ id: 1 });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create and return a filiere', async () => {
      const dto = { code: 'INF', libelle: 'Informatique' };
      repository.create.mockReturnValue(mockFiliere);
      repository.save.mockResolvedValue(mockFiliere);

      const result = await service.create(dto as any);
      expect(repository.create).toHaveBeenCalledWith(dto);
      expect(repository.save).toHaveBeenCalledWith(mockFiliere);
      expect(result).toEqual(mockFiliere);
    });
  });

  describe('update', () => {
    it('should update and return the filiere', async () => {
      const dto = { libelle: 'Informatique Updated' };
      const updated = { ...mockFiliere, ...dto };
      repository.findOneBy
        .mockResolvedValueOnce(mockFiliere)
        .mockResolvedValueOnce(updated as Filiere);
      repository.update.mockResolvedValue(undefined);

      const result = await service.update(1, dto as any);
      expect(repository.update).toHaveBeenCalledWith(1, dto);
      expect(result).toEqual(updated);
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.update(999, {} as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete the filiere', async () => {
      repository.findOneBy.mockResolvedValue(mockFiliere);
      repository.delete.mockResolvedValue({ affected: 1 } as any);

      const result = await service.remove(1);
      expect(repository.delete).toHaveBeenCalledWith(1);
      expect(result).toEqual({ affected: 1 });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    });
  });
});
