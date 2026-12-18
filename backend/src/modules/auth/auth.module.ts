import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { Permission } from './permission.entity.js';
import { RbacGuard } from './rbac.guard.js';
import { Role } from './role.entity.js';

/**
 * AuthModule provides Role/Permission entities, AuthService, AuthController, and RbacGuard.
 */
@Module({
  imports: [TypeOrmModule.forFeature([Role, Permission])],
  controllers: [AuthController],
  providers: [AuthService, RbacGuard],
  exports: [TypeOrmModule, AuthService, RbacGuard],
})
export class AuthModule {}
