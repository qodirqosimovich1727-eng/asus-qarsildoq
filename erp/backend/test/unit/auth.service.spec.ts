import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from '../../src/modules/auth/auth.service';
import { UserEntity } from '../../src/modules/users/entities/user.entity';
import { RoleEntity } from '../../src/modules/roles/entities/role.entity';
import { TenantEntity } from '../../src/modules/tenant/entities/tenant.entity';
import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
  let service: AuthService;
  let userRepository: any;
  let roleRepository: any;
  let tenantRepository: any;
  let jwtService: any;

  const mockUser = {
    id: 'user-uuid-1',
    tenant_id: 'tenant-uuid-1',
    email: 'test@example.com',
    password_hash: '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36zQEqe2SHXR3rLyqKzlm2a',
    first_name: 'Test',
    last_name: 'User',
    status: 'active',
    role_id: 'role-uuid-1',
    failed_login_attempts: 0,
    locked_until: null,
    is_email_verified: true,
  };

  beforeEach(async () => {
    userRepository = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
    };
    roleRepository = { findOne: jest.fn() };
    tenantRepository = { findOne: jest.fn(), create: jest.fn(), save: jest.fn() };
    jwtService = {
      signAsync: jest.fn().mockResolvedValue('mock-token'),
      verifyAsync: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(UserEntity), useValue: userRepository },
        { provide: getRepositoryToken(RoleEntity), useValue: roleRepository },
        { provide: getRepositoryToken(TenantEntity), useValue: tenantRepository },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  describe('register', () => {
    it('should hash password, create user, and generate tokens', async () => {
      const dto = {
        email: 'new@example.com',
        password: 'StrongPass123!',
        first_name: 'New',
        last_name: 'User',
        tenantName: 'New Company',
        tenantSlug: 'new-company',
      };

      userRepository.findOne.mockResolvedValue(null);
      tenantRepository.create.mockReturnValue({ id: 'new-tenant-id' });
      tenantRepository.save.mockResolvedValue({ id: 'new-tenant-id' });
      roleRepository.findOne.mockResolvedValue({ id: 'admin-role-id' });
      userRepository.create.mockReturnValue({ ...mockUser, id: 'new-user-id' });
      userRepository.save.mockResolvedValue({ ...mockUser, id: 'new-user-id' });

      const result = await service.register(dto);

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(userRepository.create).toHaveBeenCalled();
      // Verify password was hashed (not stored as plain text)
      const createCall = userRepository.create.mock.calls[0][0];
      expect(createCall.password_hash).not.toBe(dto.password);
    });
  });

  describe('login', () => {
    it('should validate password, update last_login, and return tokens', async () => {
      userRepository.findOne.mockResolvedValue(mockUser);
      jest.spyOn(bcrypt, 'compare').mockImplementation(() => Promise.resolve(true));
      userRepository.update.mockResolvedValue(undefined);

      const result = await service.login({ email: 'test@example.com', password: 'Admin123!' });

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(userRepository.update).toHaveBeenCalledWith(
        mockUser.id,
        expect.objectContaining({ last_login_at: expect.any(Date) }),
      );
    });

    it('should throw UnauthorizedException for invalid password', async () => {
      userRepository.findOne.mockResolvedValue(mockUser);
      jest.spyOn(bcrypt, 'compare').mockImplementation(() => Promise.resolve(false));

      await expect(
        service.login({ email: 'test@example.com', password: 'WrongPassword' }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('refreshToken', () => {
    it('should validate refresh token and issue new tokens', async () => {
      const payload = { sub: 'user-uuid-1', tenantId: 'tenant-uuid-1', email: 'test@example.com', role: 'admin' };
      jwtService.verifyAsync.mockResolvedValue(payload);
      userRepository.findOne.mockResolvedValue(mockUser);

      const result = await service.refreshToken({ refreshToken: 'valid-refresh-token' });

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(jwtService.verifyAsync).toHaveBeenCalledWith('valid-refresh-token', expect.any(Object));
    });
  });

  describe('lockAccount', () => {
    it('should lock account after 5 failed attempts', async () => {
      const userWith5Attempts = { ...mockUser, failed_login_attempts: 4 };
      userRepository.findOne.mockResolvedValue(userWith5Attempts);
      jest.spyOn(bcrypt, 'compare').mockImplementation(() => Promise.resolve(false));

      await expect(
        service.login({ email: 'test@example.com', password: 'WrongPassword' }),
      ).rejects.toThrow();

      expect(userRepository.update).toHaveBeenCalledWith(
        mockUser.id,
        expect.objectContaining({
          failed_login_attempts: 5,
          locked_until: expect.any(Date),
        }),
      );
    });
  });
});
