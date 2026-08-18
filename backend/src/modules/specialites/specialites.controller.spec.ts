import { Test, TestingModule } from '@nestjs/testing';
import { SpecialitesController } from './specialites.controller';
import { SpecialitesService } from './specialites.service';

describe('SpecialitesController', () => {
  let controller: SpecialitesController;
  let service: jest.Mocked<Partial<SpecialitesService>>;

  const mockSpecialite = { id: 1, code: 'GL', libelle: 'Genie Logiciel' };

  beforeEach(async () => {
    service = {
      findAll: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [SpecialitesController],
      providers: [{ provide: SpecialitesService, useValue: service }],
    }).compile();

    controller = module.get<SpecialitesController>(SpecialitesController);
  });

  describe('findAll', () => {
    it('should return an array of specialites', async () => {
      service.findAll.mockResolvedValue([mockSpecialite] as any);
      expect(await controller.findAll()).toEqual([mockSpecialite]);
    });
  });

  describe('findOne', () => {
    it('should return a specialite by id', async () => {
      service.findOne.mockResolvedValue(mockSpecialite as any);
      expect(await controller.findOne(1)).toEqual(mockSpecialite);
    });
  });

  describe('create', () => {
    it('should create a specialite', async () => {
      const dto = { code: 'GL', libelle: 'Genie Logiciel', filiereId: 1, etablissementId: 1, anneeAcademiqueId: 1 };
      service.create.mockResolvedValue(mockSpecialite as any);
      expect(await controller.create(dto as any)).toEqual(mockSpecialite);
    });
  });

  describe('update', () => {
    it('should update a specialite', async () => {
      const dto = { libelle: 'Updated' };
      service.update.mockResolvedValue({ ...mockSpecialite, ...dto } as any);
      expect(await controller.update(1, dto as any)).toEqual({ ...mockSpecialite, ...dto });
    });
  });

  describe('remove', () => {
    it('should remove a specialite', async () => {
      service.remove.mockResolvedValue({ affected: 1 } as any);
      expect(await controller.remove(1)).toEqual({ affected: 1 });
    });
  });
});
