import { Test, TestingModule } from '@nestjs/testing';
import { EtablissementsController } from './etablissements.controller';
import { EtablissementsService } from './etablissements.service';

describe('EtablissementsController', () => {
  let controller: EtablissementsController;
  let service: jest.Mocked<Partial<EtablissementsService>>;

  const mockEtablissement = { id: 1, code: 'ETB1', nom: 'Etablissement Test' };

  beforeEach(async () => {
    service = {
      findAll: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [EtablissementsController],
      providers: [{ provide: EtablissementsService, useValue: service }],
    }).compile();

    controller = module.get<EtablissementsController>(EtablissementsController);
  });

  describe('findAll', () => {
    it('should return an array of etablissements', async () => {
      service.findAll.mockResolvedValue([mockEtablissement] as any);
      expect(await controller.findAll()).toEqual([mockEtablissement]);
    });
  });

  describe('findOne', () => {
    it('should return an etablissement by id', async () => {
      service.findOne.mockResolvedValue(mockEtablissement as any);
      expect(await controller.findOne(1)).toEqual(mockEtablissement);
    });
  });

  describe('create', () => {
    it('should create an etablissement', async () => {
      service.create.mockResolvedValue(mockEtablissement as any);
      expect(await controller.create({ code: 'ETB1', nom: 'Etablissement Test' } as any)).toEqual(mockEtablissement);
    });
  });

  describe('update', () => {
    it('should update an etablissement', async () => {
      const dto = { nom: 'Updated' };
      service.update.mockResolvedValue({ ...mockEtablissement, ...dto } as any);
      expect(await controller.update(1, dto as any)).toEqual({ ...mockEtablissement, ...dto });
    });
  });

  describe('remove', () => {
    it('should remove an etablissement', async () => {
      service.remove.mockResolvedValue({ affected: 1 } as any);
      expect(await controller.remove(1)).toEqual({ affected: 1 });
    });
  });
});
