import { Test, TestingModule } from '@nestjs/testing';
import { FilieresController } from './filieres.controller';
import { FilieresService } from './filieres.service';

describe('FilieresController', () => {
  let controller: FilieresController;
  let service: jest.Mocked<Partial<FilieresService>>;

  const mockFiliere = { id: 1, code: 'INF', libelle: 'Informatique' };

  beforeEach(async () => {
    service = {
      findAll: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [FilieresController],
      providers: [{ provide: FilieresService, useValue: service }],
    }).compile();

    controller = module.get<FilieresController>(FilieresController);
  });

  describe('findAll', () => {
    it('should return an array of filieres', async () => {
      service.findAll.mockResolvedValue([mockFiliere] as any);
      expect(await controller.findAll()).toEqual([mockFiliere]);
    });
  });

  describe('findOne', () => {
    it('should return a filiere by id', async () => {
      service.findOne.mockResolvedValue(mockFiliere as any);
      expect(await controller.findOne(1)).toEqual(mockFiliere);
      expect(service.findOne).toHaveBeenCalledWith(1);
    });
  });

  describe('create', () => {
    it('should create a filiere', async () => {
      const dto = { code: 'INF', libelle: 'Informatique' };
      service.create.mockResolvedValue(mockFiliere as any);
      expect(await controller.create(dto as any)).toEqual(mockFiliere);
      expect(service.create).toHaveBeenCalledWith(dto);
    });
  });

  describe('update', () => {
    it('should update a filiere', async () => {
      const dto = { libelle: 'Updated' };
      service.update.mockResolvedValue({ ...mockFiliere, ...dto } as any);
      expect(await controller.update(1, dto as any)).toEqual({ ...mockFiliere, ...dto });
      expect(service.update).toHaveBeenCalledWith(1, dto);
    });
  });

  describe('remove', () => {
    it('should remove a filiere', async () => {
      service.remove.mockResolvedValue({ affected: 1 } as any);
      expect(await controller.remove(1)).toEqual({ affected: 1 });
      expect(service.remove).toHaveBeenCalledWith(1);
    });
  });
});
