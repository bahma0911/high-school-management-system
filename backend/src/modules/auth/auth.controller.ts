import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser, SignInService } from '@nestjs/authentication';
import { AuthService } from './auth.service.js';
import { CredentialsService } from './credentials.service.js';
import type { AuthUserResponseDTO } from './dto/auth-user-response.dto.js';
import type { AuthenticatedUserDTO } from './dto/authenticated-user.dto.js';
import { LoginDTO } from './dto/login.dto.js';
import { RegisterUserDTO } from './dto/register-user.dto.js';
import { Permission } from './permissions.js';
import { Public, RequirePermissions } from './rbac.decorators.js';
import { RbacGuard } from './rbac.guard.js';

/**
 * Exposes session login/logout, admin/clerk account creation (US-01),
 * current user lookup, and RBAC role/permission endpoints.
 */
@Controller('auth')
@UseGuards(RbacGuard)
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly credentialsService: CredentialsService,
    private readonly signInService: SignInService,
  ) {}

  // Sign-in creates a session cookie rather than a user resource, so return 200 instead of 201
  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: LoginDTO): Promise<{ user: AuthUserResponseDTO }> {
    const user = await this.credentialsService.verifyCredentials(
      dto.username,
      dto.password,
    );
    await this.signInService.signIn(user.id, { method: 'password' });
    return { user };
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(): Promise<void> {
    const ended = await this.signInService.signOut();
    if (!ended) {
      throw new UnauthorizedException('No active session');
    }
  }

  // Per SRS US-01 and NFR-9.1, only authorized admins or delegated clerks create accounts
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @RequirePermissions(Permission.USERS_CREATE)
  register(@Body() dto: RegisterUserDTO): Promise<AuthUserResponseDTO> {
    return this.credentialsService.registerUser(dto);
  }

  @Get('me')
  getMe(@CurrentUser() user: AuthenticatedUserDTO): AuthenticatedUserDTO {
    return user;
  }

  @Get('roles')
  @RequirePermissions(Permission.ROLES_ASSIGN)
  getRoles() {
    return this.authService.findAllRoles();
  }

  @Get('roles/:id')
  @RequirePermissions(Permission.ROLES_ASSIGN)
  getRole(@Param('id') id: string) {
    return this.authService.findRoleById(id);
  }

  @Get('permissions')
  @RequirePermissions(Permission.ROLES_ASSIGN)
  getPermissions() {
    return this.authService.findAllPermissions();
  }
}
