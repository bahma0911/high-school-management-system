import { UnauthorizedException } from '@nestjs/common';
import type { SignInService } from '@nestjs/authentication';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Subcity } from '../../config/location.enum.js';
import { Role } from '../../config/roles.enum.js';
import { Sex } from '../../config/sex.enum.js';
import { AuthController } from './auth.controller.js';
import type { AuthService } from './auth.service.js';
import type { CredentialsService } from './credentials.service.js';
import type { AuthUserResponseDTO } from './dto/auth-user-response.dto.js';

const sampleUser: AuthUserResponseDTO = {
  id: 'user-1',
  username: 'abebe.kebede',
  firstName: 'Abebe',
  fathersName: 'Kebede',
  grandFathersname: 'Tadesse',
  role: Role.TEACHER,
  email: 'abebe@example.com',
  isActive: true,
};

describe('AuthController', () => {
  let authService: AuthService;
  let credentialsService: {
    verifyCredentials: ReturnType<typeof vi.fn>;
    registerUser: ReturnType<typeof vi.fn>;
  };
  let signInService: {
    signIn: ReturnType<typeof vi.fn>;
    signOut: ReturnType<typeof vi.fn>;
  };
  let controller: AuthController;

  beforeEach(() => {
    authService = {
      findAllRoles: vi.fn(),
      findRoleById: vi.fn(),
      findAllPermissions: vi.fn(),
    } as unknown as AuthService;
    credentialsService = {
      verifyCredentials: vi.fn(() => Promise.resolve(sampleUser)),
      registerUser: vi.fn(() => Promise.resolve(sampleUser)),
    };
    signInService = {
      signIn: vi.fn(() => Promise.resolve({})),
      signOut: vi.fn(() => Promise.resolve(true)),
    };
    controller = new AuthController(
      authService,
      credentialsService as unknown as CredentialsService,
      signInService as unknown as SignInService,
    );
  });

  it('verifies credentials and creates a browser session on login', async () => {
    const result = await controller.login({
      username: 'abebe.kebede',
      password: 'Password1',
    });

    expect(credentialsService.verifyCredentials).toHaveBeenCalledWith(
      'abebe.kebede',
      'Password1',
    );
    expect(signInService.signIn).toHaveBeenCalledWith('user-1', {
      method: 'password',
    });
    expect(result).toEqual({ user: sampleUser });
  });

  it('ends the active session on logout', async () => {
    await expect(controller.logout()).resolves.toBeUndefined();
    expect(signInService.signOut).toHaveBeenCalledTimes(1);
  });

  it('throws UnauthorizedException when logout has no live session', async () => {
    signInService.signOut.mockResolvedValue(false);
    await expect(controller.logout()).rejects.toThrow(UnauthorizedException);
  });

  it('delegates account creation to CredentialsService on register', async () => {
    const dto = {
      username: 'selam.tadesse',
      password: 'Password1',
      firstName: 'Selam',
      fathersName: 'Tadesse',
      grandFathersname: 'Bekele',
      role: Role.STUDENT,
      DOB: '2009-05-10',
      sex: Sex.F,
      phoneNumber: '+251911223344',
      subcity: Subcity.BOLE,
      woreda: 3,
    };

    const result = await controller.register(dto);
    expect(credentialsService.registerUser).toHaveBeenCalledWith(dto);
    expect(result).toEqual(sampleUser);
  });

  it('returns the current authenticated user from getMe', () => {
    const currentUser = { id: 'user-1', isActive: true, role: Role.TEACHER };
    expect(controller.getMe(currentUser)).toBe(currentUser);
  });
});
