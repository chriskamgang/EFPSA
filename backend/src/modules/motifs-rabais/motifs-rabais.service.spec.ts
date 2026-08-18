import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { MotifsRabaisService } from './motifs-rabais.service';
import { MotifRabais } from '../../entities';

describe('MotifsRabaisService', () => {
  let service: MotifsRabaisService;
  let repository: jest.Mocked<Partial<Repository<MotifRabais>>>;

  const mockMotifRabais = { id: 1, code: 'MR1', libelle: 'Motif Test' } as MotifRabais;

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
        MotifsRabaisService,
        { provide: getRepositoryToken(MotifRabais), useValue: repository },
      ],
    }).compile();

    service = module.get<MotifsRabaisService>(MotifsRabaisService);
  });

  describe('findAll', () => {
    it('should return an array of motifs rabais', async () => {
      repository.find.mockResolvedValue([mockMotifRabais]);
      expect(await service.findAll()).toEqual([mockMotifRabais]);
    });
  });

  describe('findOne', () => {
    it('should return a motif rabais by id', async () => {
      repository.findOneBy.mockResolvedValue(mockMotifRabais);
      expect(await service.findOne(1)).toEqual(mockMotifRabais);
      expect(repository.findOneBy).toHaveBeenCalledWith({ id: 1 });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create and return a motif rabais', async () => {
      const dto = { code: 'MR1', libelle: 'Motif Test' };
      repository.create.mockReturnValue(mockMotifRabais);
      repository.save.mockResolvedValue(mockMotifRabais);
      expect(await service.create(dto as any)).toEqual(mockMotifRabais);
    });
  });

  describe('update', () => {
    it('should update and return the motif rabais', async () => {
      const dto = { libelle: 'Updated' };
      const updated = { ...mockMotifRabais, ...dto };
      repository.findOneBy
        .mockResolvedValueOnce(mockMotifRabais)
        .mockResolvedValueOnce(updated as MotifRabais);
      repository.update.mockResolvedValue(undefined);
      expect(await service.update(1, dto as any)).toEqual(updated);
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.update(999, {} as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete the motif rabais', async () => {
      repository.findOneBy.mockResolvedValue(mockMotifRabais);
      repository.delete.mockResolvedValue({ affected: 1 } as any);
      expect(await service.remove(1)).toEqual({ affected: 1 });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    });
  });
});
