import { Test, TestingModule } from '@nestjs/testing';
import { CyclesSpecialitesController } from './cycles-specialites.controller';
import { CyclesSpecialitesService } from './cycles-specialites.service';

describe('CyclesSpecialitesController', () => {
  let controller: CyclesSpecialitesController;
  let service: jest.Mocked<Partial<CyclesSpecialitesService>>;

  const mockCS = { id: 1, niveau: 1, specialite: { id: 1 }, cycle: { id: 1 } };

  beforeEach(async () => {
    service = {
      findAll: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [CyclesSpecialitesController],
      providers: [{ provide: CyclesSpecialitesService, useValue: service }],
    }).compile();

    controller = module.get<CyclesSpecialitesController>(CyclesSpecialitesController);
  });

  describe('findAll', () => {
    it('should return an array of cycles-specialites', async () => {
      service.findAll.mockResolvedValue([mockCS] as any);
      expect(await controller.findAll()).toEqual([mockCS]);
    });
  });

  describe('findOne', () => {
    it('should return a cycle-specialite by id', async () => {
      service.findOne.mockResolvedValue(mockCS as any);
      expect(await controller.findOne(1)).toEqual(mockCS);
    });
  });

  describe('create', () => {
    it('should create a cycle-specialite', async () => {
      const dto = { niveau: 1, specialiteId: 1, cycleId: 1 };
      service.create.mockResolvedValue(mockCS as any);
      expect(await controller.create(dto as any)).toEqual(mockCS);
    });
  });

  describe('update', () => {
    it('should update a cycle-specialite', async () => {
      const dto = { niveau: 2 };
      service.update.mockResolvedValue({ ...mockCS, ...dto } as any);
      expect(await controller.update(1, dto as any)).toEqual({ ...mockCS, ...dto });
    });
  });

  describe('remove', () => {
    it('should remove a cycle-specialite', async () => {
      service.remove.mockResolvedValue({ affected: 1 } as any);
      expect(await controller.remove(1)).toEqual({ affected: 1 });
    });
  });
});
