import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { Permission } from './permissions.js';
import { RequirePermissions } from './rbac.decorators.js';
import { RbacGuard } from './rbac.guard.js';

/**
 * Exposes RBAC role and permission endpoints protected by RbacGuard.
 */
@Controller('auth')
@UseGuards(RbacGuard)
export class AuthController {
  constructor(private readonly authService: AuthService) {}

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
