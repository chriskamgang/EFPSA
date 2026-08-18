import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { RegionsService } from './regions.service';
import { Region } from '../../entities';

describe('RegionsService', () => {
  let service: RegionsService;
  let repository: jest.Mocked<Partial<Repository<Region>>>;

  const mockRegion = { id: 1, code: 'CE', nom: 'Centre' } as Region;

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
        RegionsService,
        { provide: getRepositoryToken(Region), useValue: repository },
      ],
    }).compile();

    service = module.get<RegionsService>(RegionsService);
  });

  describe('findAll', () => {
    it('should return an array of regions', async () => {
      repository.find.mockResolvedValue([mockRegion]);
      expect(await service.findAll()).toEqual([mockRegion]);
    });
  });

  describe('findOne', () => {
    it('should return a region by id', async () => {
      repository.findOneBy.mockResolvedValue(mockRegion);
      expect(await service.findOne(1)).toEqual(mockRegion);
      expect(repository.findOneBy).toHaveBeenCalledWith({ id: 1 });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create and return a region', async () => {
      const dto = { code: 'CE', nom: 'Centre' };
      repository.create.mockReturnValue(mockRegion);
      repository.save.mockResolvedValue(mockRegion);
      expect(await service.create(dto as any)).toEqual(mockRegion);
    });
  });

  describe('update', () => {
    it('should update and return the region', async () => {
      const dto = { nom: 'Centre Updated' };
      const updated = { ...mockRegion, ...dto };
      repository.findOneBy
        .mockResolvedValueOnce(mockRegion)
        .mockResolvedValueOnce(updated as Region);
      repository.update.mockResolvedValue(undefined);
      expect(await service.update(1, dto as any)).toEqual(updated);
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.update(999, {} as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete the region', async () => {
      repository.findOneBy.mockResolvedValue(mockRegion);
      repository.delete.mockResolvedValue({ affected: 1 } as any);
      expect(await service.remove(1)).toEqual({ affected: 1 });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);
      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    });
  });
});
