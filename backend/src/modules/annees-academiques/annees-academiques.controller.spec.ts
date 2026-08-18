import { Test, TestingModule } from '@nestjs/testing';
import { AnneesAcademiquesController } from './annees-academiques.controller';
import { AnneesAcademiquesService } from './annees-academiques.service';

describe('AnneesAcademiquesController', () => {
  let controller: AnneesAcademiquesController;
  let service: jest.Mocked<Partial<AnneesAcademiquesService>>;

  const mockAnnee = { id: 1, code: '2025-2026', libelle: 'Annee 2025-2026', estActive: false };

  beforeEach(async () => {
    service = {
      findAll: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
      activer: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AnneesAcademiquesController],
      providers: [{ provide: AnneesAcademiquesService, useValue: service }],
    }).compile();

    controller = module.get<AnneesAcademiquesController>(AnneesAcademiquesController);
  });

  describe('findAll', () => {
    it('should return an array of annees academiques', async () => {
      service.findAll.mockResolvedValue([mockAnnee] as any);
      expect(await controller.findAll()).toEqual([mockAnnee]);
    });
  });

  describe('findOne', () => {
    it('should return an annee academique by id', async () => {
      service.findOne.mockResolvedValue(mockAnnee as any);
      expect(await controller.findOne(1)).toEqual(mockAnnee);
    });
  });

  describe('create', () => {
    it('should create an annee academique', async () => {
      service.create.mockResolvedValue(mockAnnee as any);
      expect(await controller.create({ code: '2025-2026', libelle: 'Annee 2025-2026' } as any)).toEqual(mockAnnee);
    });
  });

  describe('update', () => {
    it('should update an annee academique', async () => {
      const dto = { libelle: 'Updated' };
      service.update.mockResolvedValue({ ...mockAnnee, ...dto } as any);
      expect(await controller.update(1, dto as any)).toEqual({ ...mockAnnee, ...dto });
    });
  });

  describe('activer', () => {
    it('should activate an annee academique', async () => {
      const activated = { ...mockAnnee, estActive: true };
      service.activer.mockResolvedValue(activated as any);
      expect(await controller.activer(1)).toEqual(activated);
      expect(service.activer).toHaveBeenCalledWith(1);
    });
  });

  describe('remove', () => {
    it('should remove an annee academique', async () => {
      service.remove.mockResolvedValue({ affected: 1 } as any);
      expect(await controller.remove(1)).toEqual({ affected: 1 });
    });
  });
});
