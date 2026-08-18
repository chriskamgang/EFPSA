import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: jest.Mocked<Partial<AuthService>>;

  beforeEach(async () => {
    authService = {
      validateUser: jest.fn(),
      login: jest.fn(),
      getProfile: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: authService }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  describe('login', () => {
    it('should return login result when credentials are valid', async () => {
      const user = { id: 1, compte: 'admin', role: 'admin' };
      const loginResult = { access_token: 'jwt-token', user };
      authService.validateUser.mockResolvedValue(user);
      authService.login.mockResolvedValue(loginResult);

      const result = await controller.login({
        compte: 'admin',
        motDePasse: 'password',
      });

      expect(authService.validateUser).toHaveBeenCalledWith(
        'admin',
        'password',
      );
      expect(authService.login).toHaveBeenCalledWith(user);
      expect(result).toEqual(loginResult);
    });

    it('should throw UnauthorizedException when credentials are invalid', async () => {
      authService.validateUser.mockResolvedValue(null);

      await expect(
        controller.login({ compte: 'admin', motDePasse: 'wrong' }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('getProfile', () => {
    it('should return user profile', async () => {
      const profile = { id: 1, compte: 'admin', nom: 'Admin' };
      authService.getProfile.mockResolvedValue(profile);

      const result = await controller.getProfile({ id: 1 });

      expect(authService.getProfile).toHaveBeenCalledWith(1);
      expect(result).toEqual(profile);
    });
  });
});
