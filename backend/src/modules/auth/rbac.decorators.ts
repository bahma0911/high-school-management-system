import { SetMetadata } from '@nestjs/common';
import { Role } from '../../config/roles.enum.js';
import type { PermissionCode } from './permissions.js';

export const IS_PUBLIC_KEY = 'isPublic';
export const ROLES_KEY = 'roles';
export const PERMISSIONS_KEY = 'permissions';

/**
 * Marks a route or controller as publicly accessible (bypasses RbacGuard).
 * Use on login or health-check endpoints.
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

/**
 * Restricts a route or controller to users holding at least one of the specified roles.
 */
export const RequireRoles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);

/**
 * Restricts a route or controller to users holding all specified permissions.
 */
export const RequirePermissions = (...permissions: PermissionCode[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);
