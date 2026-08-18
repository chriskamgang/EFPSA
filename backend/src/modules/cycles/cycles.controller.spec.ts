import { Test, TestingModule } from '@nestjs/testing';
import { CyclesController } from './cycles.controller';
import { CyclesService } from './cycles.service';

describe('CyclesController', () => {
  let controller: CyclesController;
  let service: jest.Mocked<Partial<CyclesService>>;

  const mockCycle = { id: 1, code: 'L', libelle: 'Licence' };

  beforeEach(async () => {
    service = {
      findAll: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [CyclesController],
      providers: [{ provide: CyclesService, useValue: service }],
    }).compile();

    controller = module.get<CyclesController>(CyclesController);
  });

  describe('findAll', () => {
    it('should return an array of cycles', async () => {
      service.findAll.mockResolvedValue([mockCycle] as any);
      expect(await controller.findAll()).toEqual([mockCycle]);
    });
  });

  describe('findOne', () => {
    it('should return a cycle by id', async () => {
      service.findOne.mockResolvedValue(mockCycle as any);
      expect(await controller.findOne(1)).toEqual(mockCycle);
    });
  });

  describe('create', () => {
    it('should create a cycle', async () => {
      const dto = { code: 'L', libelle: 'Licence' };
      service.create.mockResolvedValue(mockCycle as any);
      expect(await controller.create(dto as any)).toEqual(mockCycle);
    });
  });

  describe('update', () => {
    it('should update a cycle', async () => {
      const dto = { libelle: 'Updated' };
      service.update.mockResolvedValue({ ...mockCycle, ...dto } as any);
      expect(await controller.update(1, dto as any)).toEqual({ ...mockCycle, ...dto });
    });
  });

  describe('remove', () => {
    it('should remove a cycle', async () => {
      service.remove.mockResolvedValue({ affected: 1 } as any);
      expect(await controller.remove(1)).toEqual({ affected: 1 });
    });
  });
});
