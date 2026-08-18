import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { ExamensService } from './examens.service';
import { Examen } from '../../entities';

describe('ExamensService', () => {
  let service: ExamensService;
  let repository: jest.Mocked<Partial<Repository<Examen>>>;

  const mockExamen = { id: 1, code: 'EX1', libelle: 'Examen Test' } as Examen;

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
        ExamensService,
        { provide: getRepositoryToken(Examen), useValue: repository },
      ],
    }).compile();

    service = module.get<ExamensService>(ExamensService);
  });

  describe('findAll', () => {
    it('should return an array of examens', async () => {
      repository.find.mockResolvedValue([mockExamen]);
      expect(await service.findAll()).toEqual([mockExamen]);
    });
  });

  describe('findOne', () => {
    it('should return an examen by id', async () => {
      repository.findOneBy.mockResolvedValue(mockExamen);
      expect(await service.findOne(1)).toEqual(mockExamen);
      expect(repository.findOneBy).toHaveBeenCalledWith({ id: 1 });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create and return an examen', async () => {
      const dto = { code: 'EX1', libelle: 'Examen Test' };
      repository.create.mockReturnValue(mockExamen);
      repository.save.mockResolvedValue(mockExamen);
      expect(await service.create(dto as any)).toEqual(mockExamen);
    });
  });

  describe('update', () => {
    it('should update and return the examen', async () => {
      const dto = { libelle: 'Updated' };
      const updated = { ...mockExamen, ...dto };
      repository.findOneBy
        .mockResolvedValueOnce(mockExamen)
        .mockResolvedValueOnce(updated as Examen);
      repository.update.mockResolvedValue(undefined);
      expect(await service.update(1, dto as any)).toEqual(updated);
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.update(999, {} as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete the examen', async () => {
      repository.findOneBy.mockResolvedValue(mockExamen);
      repository.delete.mockResolvedValue({ affected: 1 } as any);
      expect(await service.remove(1)).toEqual({ affected: 1 });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    });
  });
});
