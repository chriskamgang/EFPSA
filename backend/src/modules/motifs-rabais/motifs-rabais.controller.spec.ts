import { Test, TestingModule } from '@nestjs/testing';
import { MotifsRabaisController } from './motifs-rabais.controller';
import { MotifsRabaisService } from './motifs-rabais.service';

describe('MotifsRabaisController', () => {
  let controller: MotifsRabaisController;
  let service: jest.Mocked<Partial<MotifsRabaisService>>;

  const mockMotifRabais = { id: 1, code: 'MR1', libelle: 'Motif Test' };

  beforeEach(async () => {
    service = {
      findAll: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [MotifsRabaisController],
      providers: [{ provide: MotifsRabaisService, useValue: service }],
    }).compile();

    controller = module.get<MotifsRabaisController>(MotifsRabaisController);
  });

  describe('findAll', () => {
    it('should return an array of motifs rabais', async () => {
      service.findAll.mockResolvedValue([mockMotifRabais] as any);
      expect(await controller.findAll()).toEqual([mockMotifRabais]);
    });
  });

  describe('findOne', () => {
    it('should return a motif rabais by id', async () => {
      service.findOne.mockResolvedValue(mockMotifRabais as any);
      expect(await controller.findOne(1)).toEqual(mockMotifRabais);
    });
  });

  describe('create', () => {
    it('should create a motif rabais', async () => {
      service.create.mockResolvedValue(mockMotifRabais as any);
      expect(await controller.create({ code: 'MR1', libelle: 'Motif Test' } as any)).toEqual(mockMotifRabais);
    });
  });

  describe('update', () => {
    it('should update a motif rabais', async () => {
      const dto = { libelle: 'Updated' };
      service.update.mockResolvedValue({ ...mockMotifRabais, ...dto } as any);
      expect(await controller.update(1, dto as any)).toEqual({ ...mockMotifRabais, ...dto });
    });
  });

  describe('remove', () => {
    it('should remove a motif rabais', async () => {
      service.remove.mockResolvedValue({ affected: 1 } as any);
      expect(await controller.remove(1)).toEqual({ affected: 1 });
    });
  });
});
