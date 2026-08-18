import { Test, TestingModule } from '@nestjs/testing';
import { TranchesScolariteController } from './tranches-scolarite.controller';
import { TranchesScolariteService } from './tranches-scolarite.service';

describe('TranchesScolariteController', () => {
  let controller: TranchesScolariteController;
  let service: jest.Mocked<Partial<TranchesScolariteService>>;

  const mockTranche = { id: 1, code: 'T1', libelle: 'Tranche 1', montant: 100000 };

  beforeEach(async () => {
    service = {
      findAll: jest.fn(),
      findOne: jest.fn(),
      filter: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TranchesScolariteController],
      providers: [{ provide: TranchesScolariteService, useValue: service }],
    }).compile();

    controller = module.get<TranchesScolariteController>(TranchesScolariteController);
  });

  describe('findAll', () => {
    it('should return an array of tranches', async () => {
      service.findAll.mockResolvedValue([mockTranche] as any);
      expect(await controller.findAll()).toEqual([mockTranche]);
    });
  });

  describe('filter', () => {
    it('should call filter with parsed parameters', async () => {
      service.filter.mockResolvedValue([mockTranche] as any);
      const result = await controller.filter('1', '2', 'S1');
      expect(service.filter).toHaveBeenCalledWith(1, 2, 'S1');
      expect(result).toEqual([mockTranche]);
    });

    it('should pass undefined for missing parameters', async () => {
      service.filter.mockResolvedValue([mockTranche] as any);
      await controller.filter(undefined, undefined, undefined);
      expect(service.filter).toHaveBeenCalledWith(undefined, undefined, undefined);
    });
  });

  describe('findOne', () => {
    it('should return a tranche by id', async () => {
      service.findOne.mockResolvedValue(mockTranche as any);
      expect(await controller.findOne(1)).toEqual(mockTranche);
    });
  });

  describe('create', () => {
    it('should create a tranche', async () => {
      service.create.mockResolvedValue(mockTranche as any);
      expect(await controller.create({} as any)).toEqual(mockTranche);
    });
  });

  describe('update', () => {
    it('should update a tranche', async () => {
      const dto = { libelle: 'Updated' };
      service.update.mockResolvedValue({ ...mockTranche, ...dto } as any);
      expect(await controller.update(1, dto as any)).toEqual({ ...mockTranche, ...dto });
    });
  });

  describe('remove', () => {
    it('should remove a tranche', async () => {
      service.remove.mockResolvedValue({ affected: 1 } as any);
      expect(await controller.remove(1)).toEqual({ affected: 1 });
    });
  });
});
