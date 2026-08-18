import { Test, TestingModule } from '@nestjs/testing';
import { DepartementsController } from './departements.controller';
import { DepartementsService } from './departements.service';

describe('DepartementsController', () => {
  let controller: DepartementsController;
  let service: jest.Mocked<Partial<DepartementsService>>;

  const mockDepartement = { id: 1, code: 'MFI', nom: 'Mifi', region: { id: 1 } };

  beforeEach(async () => {
    service = {
      findAll: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [DepartementsController],
      providers: [{ provide: DepartementsService, useValue: service }],
    }).compile();

    controller = module.get<DepartementsController>(DepartementsController);
  });

  describe('findAll', () => {
    it('should return an array of departements', async () => {
      service.findAll.mockResolvedValue([mockDepartement] as any);
      expect(await controller.findAll()).toEqual([mockDepartement]);
    });
  });

  describe('findOne', () => {
    it('should return a departement by id', async () => {
      service.findOne.mockResolvedValue(mockDepartement as any);
      expect(await controller.findOne(1)).toEqual(mockDepartement);
    });
  });

  describe('create', () => {
    it('should create a departement', async () => {
      const dto = { code: 'MFI', nom: 'Mifi', regionId: 1 };
      service.create.mockResolvedValue(mockDepartement as any);
      expect(await controller.create(dto as any)).toEqual(mockDepartement);
    });
  });

  describe('update', () => {
    it('should update a departement', async () => {
      const dto = { nom: 'Updated' };
      service.update.mockResolvedValue({ ...mockDepartement, ...dto } as any);
      expect(await controller.update(1, dto as any)).toEqual({ ...mockDepartement, ...dto });
    });
  });

  describe('remove', () => {
    it('should remove a departement', async () => {
      service.remove.mockResolvedValue({ affected: 1 } as any);
      expect(await controller.remove(1)).toEqual({ affected: 1 });
    });
  });
});
