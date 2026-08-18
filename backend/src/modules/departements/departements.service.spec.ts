import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { DepartementsService } from './departements.service';
import { Departement } from '../../entities';

describe('DepartementsService', () => {
  let service: DepartementsService;
  let repository: jest.Mocked<Partial<Repository<Departement>>>;

  const mockDepartement = {
    id: 1,
    code: 'MFI',
    nom: 'Mifi',
    region: { id: 1 },
  } as any as Departement;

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
        DepartementsService,
        { provide: getRepositoryToken(Departement), useValue: repository },
      ],
    }).compile();

    service = module.get<DepartementsService>(DepartementsService);
  });

  describe('findAll', () => {
    it('should return departements with region relation', async () => {
      repository.find.mockResolvedValue([mockDepartement]);
      const result = await service.findAll();
      expect(result).toEqual([mockDepartement]);
      expect(repository.find).toHaveBeenCalledWith({
        relations: { region: true },
      });
    });
  });

  describe('findOne', () => {
    it('should return a departement with region relation', async () => {
      repository.findOne.mockResolvedValue(mockDepartement);
      const result = await service.findOne(1);
      expect(result).toEqual(mockDepartement);
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: { region: true },
      });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOne.mockResolvedValue(null);
      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create with regionId mapped to region object', async () => {
      const dto = { code: 'MFI', nom: 'Mifi', regionId: 1 };
      repository.create.mockReturnValue(mockDepartement);
      repository.save.mockResolvedValue(mockDepartement);

      const result = await service.create(dto as any);
      expect(repository.create).toHaveBeenCalledWith({
        code: 'MFI',
        nom: 'Mifi',
        region: { id: 1 },
      });
      expect(result).toEqual(mockDepartement);
    });
  });

  describe('update', () => {
    it('should update and return the departement', async () => {
      const dto = { nom: 'Updated', regionId: 2 };
      repository.findOne
        .mockResolvedValueOnce(mockDepartement)
        .mockResolvedValueOnce({ ...mockDepartement, nom: 'Updated' } as Departement);
      repository.update.mockResolvedValue(undefined);

      const result = await service.update(1, dto as any);
      expect(repository.update).toHaveBeenCalledWith(1, {
        nom: 'Updated',
        region: { id: 2 },
      });
      expect(result).toHaveProperty('nom', 'Updated');
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOne.mockResolvedValue(null);
      await expect(service.update(999, {} as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete the departement', async () => {
      repository.findOne.mockResolvedValue(mockDepartement);
      repository.delete.mockResolvedValue({ affected: 1 } as any);
      expect(await service.remove(1)).toEqual({ affected: 1 });
    });

    it('should throw NotFoundException when not found', async () => {
      repository.findOne.mockResolvedValue(null);
      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    });
  });
});
