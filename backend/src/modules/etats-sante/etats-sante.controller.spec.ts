import { Test, TestingModule } from '@nestjs/testing';
import { EtatsSanteController } from './etats-sante.controller';
import { EtatsSanteService } from './etats-sante.service';

describe('EtatsSanteController', () => {
  let controller: EtatsSanteController;
  let service: jest.Mocked<Partial<EtatsSanteService>>;

  const mockEtatSante = { id: 1, code: 'APT', libelle: 'Apte' };

  beforeEach(async () => {
    service = {
      findAll: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [EtatsSanteController],
      providers: [{ provide: EtatsSanteService, useValue: service }],
    }).compile();

    controller = module.get<EtatsSanteController>(EtatsSanteController);
  });

  describe('findAll', () => {
    it('should return an array of etats sante', async () => {
      service.findAll.mockResolvedValue([mockEtatSante] as any);
      expect(await controller.findAll()).toEqual([mockEtatSante]);
    });
  });

  describe('findOne', () => {
    it('should return an etat sante by id', async () => {
      service.findOne.mockResolvedValue(mockEtatSante as any);
      expect(await controller.findOne(1)).toEqual(mockEtatSante);
    });
  });

  describe('create', () => {
    it('should create an etat sante', async () => {
      service.create.mockResolvedValue(mockEtatSante as any);
      expect(await controller.create({ code: 'APT', libelle: 'Apte' } as any)).toEqual(mockEtatSante);
    });
  });

  describe('update', () => {
    it('should update an etat sante', async () => {
      const dto = { libelle: 'Updated' };
      service.update.mockResolvedValue({ ...mockEtatSante, ...dto } as any);
      expect(await controller.update(1, dto as any)).toEqual({ ...mockEtatSante, ...dto });
    });
  });

  describe('remove', () => {
    it('should remove an etat sante', async () => {
      service.remove.mockResolvedValue({ affected: 1 } as any);
      expect(await controller.remove(1)).toEqual({ affected: 1 });
    });
  });
});
