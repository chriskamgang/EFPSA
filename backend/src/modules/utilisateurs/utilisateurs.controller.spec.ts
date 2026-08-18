import { Test, TestingModule } from '@nestjs/testing';
import { UtilisateursController } from './utilisateurs.controller';
import { UtilisateursService } from './utilisateurs.service';

describe('UtilisateursController', () => {
  let controller: UtilisateursController;
  let service: jest.Mocked<Partial<UtilisateursService>>;

  const mockUser = { id: 1, compte: 'admin', nom: 'Admin', prenom: 'User', role: 'admin' };

  beforeEach(async () => {
    service = {
      findAll: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UtilisateursController],
      providers: [{ provide: UtilisateursService, useValue: service }],
    }).compile();

    controller = module.get<UtilisateursController>(UtilisateursController);
  });

  describe('findAll', () => {
    it('should return an array of utilisateurs', async () => {
      service.findAll.mockResolvedValue([mockUser] as any);
      expect(await controller.findAll()).toEqual([mockUser]);
    });
  });

  describe('findOne', () => {
    it('should return a utilisateur by id', async () => {
      service.findOne.mockResolvedValue(mockUser as any);
      expect(await controller.findOne(1)).toEqual(mockUser);
    });
  });

  describe('create', () => {
    it('should create a utilisateur', async () => {
      const dto = { compte: 'admin', motDePasse: 'pass', nom: 'Admin', prenom: 'User', role: 'admin', actif: true };
      service.create.mockResolvedValue(mockUser as any);
      expect(await controller.create(dto as any)).toEqual(mockUser);
    });
  });

  describe('update', () => {
    it('should update a utilisateur', async () => {
      const dto = { nom: 'Updated' };
      service.update.mockResolvedValue({ ...mockUser, ...dto } as any);
      expect(await controller.update(1, dto as any)).toEqual({ ...mockUser, ...dto });
    });
  });

  describe('remove', () => {
    it('should remove a utilisateur', async () => {
      service.remove.mockResolvedValue({ affected: 1 } as any);
      expect(await controller.remove(1)).toEqual({ affected: 1 });
    });
  });
});
