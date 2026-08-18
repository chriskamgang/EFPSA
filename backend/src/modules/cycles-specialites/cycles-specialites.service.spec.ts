import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { CyclesSpecialitesService } from './cycles-specialites.service';
import { CycleSpecialite } from '../../entities';

describe('CyclesSpecialitesService', () => {
  let service: CyclesSpecialitesService;
  let repository: jest.Mocked<Partial<Repository<CycleSpecialite>>>;

  const mockCS = {
    id: 1,
    niveau: 1,
    specialite: { id: 1 },
    cycle: { id: 1 },
  } as any as CycleSpecialite;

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
        CyclesSpecialitesService,
        { provide: getRepositoryToken(CycleSpecialite), useValue: repository },
      ],
    }).compile();

    service = module.get<CyclesSpecialitesService>(CyclesSpecialitesService);
  });

  describe('findAll', () => {
    it('should return cycles-specialites with relations', async () => {
      repository.find.mockResolvedValue([mockCS]);
      const result = await service.findAll();
      expect(result).toEqual([mockCS]);
      expect(repository.find).toHaveBeenCalledWith({
        relations: { specialite: true, cycle: true },
      });
    });
  });

  describe('findOne', () => {
    it('should return a cycle-specialite with relations', async () => {
      repository.findOne.mockResolvedValue(mockCS);
      const result = await service.findOne(1);
      expect(result).toEqual(mockCS);
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: { specialite: true, cycle: true },
      });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOne.mockResolvedValue(null);
      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create with relation ids mapped to objects', async () => {
      const dto = { niveau: 1, specialiteId: 1, cycleId: 1 };
      repository.create.mockReturnValue(mockCS);
      repository.save.mockResolvedValue(mockCS);

      const result = await service.create(dto as any);
      expect(repository.create).toHaveBeenCalledWith({
        niveau: 1,
        specialite: { id: 1 },
        cycle: { id: 1 },
      });
      expect(result).toEqual(mockCS);
    });
  });

  describe('update', () => {
    it('should update and return the cycle-specialite', async () => {
      const dto = { niveau: 2, specialiteId: 3 };
      repository.findOne
        .mockResolvedValueOnce(mockCS)
        .mockResolvedValueOnce({ ...mockCS, niveau: 2 } as CycleSpecialite);
      repository.update.mockResolvedValue(undefined);

      const result = await service.update(1, dto as any);
      expect(repository.update).toHaveBeenCalledWith(1, {
        niveau: 2,
        specialite: { id: 3 },
      });
      expect(result).toHaveProperty('niveau', 2);
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOne.mockResolvedValue(null);
      await expect(service.update(999, {} as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete the cycle-specialite', async () => {
      repository.findOne.mockResolvedValue(mockCS);
      repository.delete.mockResolvedValue({ affected: 1 } as any);
      expect(await service.remove(1)).toEqual({ affected: 1 });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOne.mockResolvedValue(null);
      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    });
  });
});
