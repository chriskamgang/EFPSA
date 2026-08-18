import { Test, TestingModule } from '@nestjs/testing';
import { BanquesController } from './banques.controller';
import { BanquesService } from './banques.service';

describe('BanquesController', () => {
  let controller: BanquesController;
  let service: jest.Mocked<Partial<BanquesService>>;

  const mockBanque = { id: 1, code: 'BQ1', libelle: 'Banque Test' };

  beforeEach(async () => {
    service = {
      findAll: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [BanquesController],
      providers: [{ provide: BanquesService, useValue: service }],
    }).compile();

    controller = module.get<BanquesController>(BanquesController);
  });

  describe('findAll', () => {
    it('should return an array of banques', async () => {
      service.findAll.mockResolvedValue([mockBanque] as any);
      expect(await controller.findAll()).toEqual([mockBanque]);
    });
  });

  describe('findOne', () => {
    it('should return a banque by id', async () => {
      service.findOne.mockResolvedValue(mockBanque as any);
      expect(await controller.findOne(1)).toEqual(mockBanque);
    });
  });

  describe('create', () => {
    it('should create a banque', async () => {
      service.create.mockResolvedValue(mockBanque as any);
      expect(await controller.create({ code: 'BQ1', libelle: 'Banque Test' } as any)).toEqual(mockBanque);
    });
  });

  describe('update', () => {
    it('should update a banque', async () => {
      const dto = { libelle: 'Updated' };
      service.update.mockResolvedValue({ ...mockBanque, ...dto } as any);
      expect(await controller.update(1, dto as any)).toEqual({ ...mockBanque, ...dto });
    });
  });

  describe('remove', () => {
    it('should remove a banque', async () => {
      service.remove.mockResolvedValue({ affected: 1 } as any);
      expect(await controller.remove(1)).toEqual({ affected: 1 });
    });
  });
});
