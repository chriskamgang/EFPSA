import { Test, TestingModule } from '@nestjs/testing';
import { ExamensController } from './examens.controller';
import { ExamensService } from './examens.service';

describe('ExamensController', () => {
  let controller: ExamensController;
  let service: jest.Mocked<Partial<ExamensService>>;

  const mockExamen = { id: 1, code: 'EX1', libelle: 'Examen Test' };

  beforeEach(async () => {
    service = {
      findAll: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ExamensController],
      providers: [{ provide: ExamensService, useValue: service }],
    }).compile();

    controller = module.get<ExamensController>(ExamensController);
  });

  describe('findAll', () => {
    it('should return an array of examens', async () => {
      service.findAll.mockResolvedValue([mockExamen] as any);
      expect(await controller.findAll()).toEqual([mockExamen]);
    });
  });

  describe('findOne', () => {
    it('should return an examen by id', async () => {
      service.findOne.mockResolvedValue(mockExamen as any);
      expect(await controller.findOne(1)).toEqual(mockExamen);
    });
  });

  describe('create', () => {
    it('should create an examen', async () => {
      service.create.mockResolvedValue(mockExamen as any);
      expect(await controller.create({ code: 'EX1', libelle: 'Examen Test' } as any)).toEqual(mockExamen);
    });
  });

  describe('update', () => {
    it('should update an examen', async () => {
      const dto = { libelle: 'Updated' };
      service.update.mockResolvedValue({ ...mockExamen, ...dto } as any);
      expect(await controller.update(1, dto as any)).toEqual({ ...mockExamen, ...dto });
    });
  });

  describe('remove', () => {
    it('should remove an examen', async () => {
      service.remove.mockResolvedValue({ affected: 1 } as any);
      expect(await controller.remove(1)).toEqual({ affected: 1 });
    });
  });
});
