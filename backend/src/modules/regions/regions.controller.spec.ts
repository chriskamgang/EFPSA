import { Test, TestingModule } from '@nestjs/testing';
import { RegionsController } from './regions.controller';
import { RegionsService } from './regions.service';

describe('RegionsController', () => {
  let controller: RegionsController;
  let service: jest.Mocked<Partial<RegionsService>>;

  const mockRegion = { id: 1, code: 'CE', nom: 'Centre' };

  beforeEach(async () => {
    service = {
      findAll: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [RegionsController],
      providers: [{ provide: RegionsService, useValue: service }],
    }).compile();

    controller = module.get<RegionsController>(RegionsController);
  });

  describe('findAll', () => {
    it('should return an array of regions', async () => {
      service.findAll.mockResolvedValue([mockRegion] as any);
      expect(await controller.findAll()).toEqual([mockRegion]);
    });
  });

  describe('findOne', () => {
    it('should return a region by id', async () => {
      service.findOne.mockResolvedValue(mockRegion as any);
      expect(await controller.findOne(1)).toEqual(mockRegion);
    });
  });

  describe('create', () => {
    it('should create a region', async () => {
      service.create.mockResolvedValue(mockRegion as any);
      expect(await controller.create({ code: 'CE', nom: 'Centre' } as any)).toEqual(mockRegion);
    });
  });

  describe('update', () => {
    it('should update a region', async () => {
      const dto = { nom: 'Updated' };
      service.update.mockResolvedValue({ ...mockRegion, ...dto } as any);
      expect(await controller.update(1, dto as any)).toEqual({ ...mockRegion, ...dto });
    });
  });

  describe('remove', () => {
    it('should remove a region', async () => {
      service.remove.mockResolvedValue({ affected: 1 } as any);
      expect(await controller.remove(1)).toEqual({ affected: 1 });
    });
  });
});
