import { Test, TestingModule } from '@nestjs/testing';
import { TypesPaiementController } from './types-paiement.controller';
import { TypesPaiementService } from './types-paiement.service';

describe('TypesPaiementController', () => {
  let controller: TypesPaiementController;
  let service: jest.Mocked<Partial<TypesPaiementService>>;

  const mockTypePaiement = { id: 1, code: 'ESP', libelle: 'Especes' };

  beforeEach(async () => {
    service = {
      findAll: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TypesPaiementController],
      providers: [{ provide: TypesPaiementService, useValue: service }],
    }).compile();

    controller = module.get<TypesPaiementController>(TypesPaiementController);
  });

  describe('findAll', () => {
    it('should return an array of types paiement', async () => {
      service.findAll.mockResolvedValue([mockTypePaiement] as any);
      expect(await controller.findAll()).toEqual([mockTypePaiement]);
    });
  });

  describe('findOne', () => {
    it('should return a type paiement by id', async () => {
      service.findOne.mockResolvedValue(mockTypePaiement as any);
      expect(await controller.findOne(1)).toEqual(mockTypePaiement);
    });
  });

  describe('create', () => {
    it('should create a type paiement', async () => {
      service.create.mockResolvedValue(mockTypePaiement as any);
      expect(await controller.create({ code: 'ESP', libelle: 'Especes' } as any)).toEqual(mockTypePaiement);
    });
  });

  describe('update', () => {
    it('should update a type paiement', async () => {
      const dto = { libelle: 'Updated' };
      service.update.mockResolvedValue({ ...mockTypePaiement, ...dto } as any);
      expect(await controller.update(1, dto as any)).toEqual({ ...mockTypePaiement, ...dto });
    });
  });

  describe('remove', () => {
    it('should remove a type paiement', async () => {
      service.remove.mockResolvedValue({ affected: 1 } as any);
      expect(await controller.remove(1)).toEqual({ affected: 1 });
    });
  });
});
