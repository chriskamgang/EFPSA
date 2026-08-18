import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { CyclesService } from './cycles.service';
import { Cycle } from '../../entities';

describe('CyclesService', () => {
  let service: CyclesService;
  let repository: jest.Mocked<Partial<Repository<Cycle>>>;

  const mockCycle = { id: 1, code: 'L', libelle: 'Licence' } as Cycle;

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
        CyclesService,
        { provide: getRepositoryToken(Cycle), useValue: repository },
      ],
    }).compile();

    service = module.get<CyclesService>(CyclesService);
  });

  describe('findAll', () => {
    it('should return an array of cycles', async () => {
      repository.find.mockResolvedValue([mockCycle]);
      expect(await service.findAll()).toEqual([mockCycle]);
    });
  });

  describe('findOne', () => {
    it('should return a cycle by id', async () => {
      repository.findOneBy.mockResolvedValue(mockCycle);
      expect(await service.findOne(1)).toEqual(mockCycle);
      expect(repository.findOneBy).toHaveBeenCalledWith({ id: 1 });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create and return a cycle', async () => {
      const dto = { code: 'L', libelle: 'Licence' };
      repository.create.mockReturnValue(mockCycle);
      repository.save.mockResolvedValue(mockCycle);
      expect(await service.create(dto as any)).toEqual(mockCycle);
      expect(repository.create).toHaveBeenCalledWith(dto);
    });
  });

  describe('update', () => {
    it('should update and return the cycle', async () => {
      const dto = { libelle: 'Licence Updated' };
      const updated = { ...mockCycle, ...dto };
      repository.findOneBy
        .mockResolvedValueOnce(mockCycle)
        .mockResolvedValueOnce(updated as Cycle);
      repository.update.mockResolvedValue(undefined);
      expect(await service.update(1, dto as any)).toEqual(updated);
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.update(999, {} as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete the cycle', async () => {
      repository.findOneBy.mockResolvedValue(mockCycle);
      repository.delete.mockResolvedValue({ affected: 1 } as any);
      expect(await service.remove(1)).toEqual({ affected: 1 });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    });
  });
});
