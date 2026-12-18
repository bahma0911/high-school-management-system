import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { TokenService, type TokenPair } from '@nestjs/authentication';
import { CredentialsService } from './credentials.service.js';
import type { AuthUserResponseDTO } from './dto/auth-user-response.dto.js';
import { LoginDTO } from './dto/login.dto.js';
import { RefreshTokenDTO } from './dto/refresh-token.dto.js';
import { Public } from './rbac.decorators.js';

/**
 * Exposes Bearer JWT access + rotating refresh token endpoints for clients
 * that do not store browser cookies (mobile apps, CLIs, external scripts).
 */
@Public()
@Controller('auth/token')
export class TokensController {
  constructor(
    private readonly credentialsService: CredentialsService,
    private readonly tokenService: TokenService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async issue(
    @Body() dto: LoginDTO,
  ): Promise<TokenPair & { user: AuthUserResponseDTO }> {
    const user = await this.credentialsService.verifyCredentials(
      dto.username,
      dto.password,
    );
    const tokens = await this.tokenService.issue(user.id, {
      method: 'password',
    });
    return { ...tokens, user };
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  refresh(@Body() dto: RefreshTokenDTO): Promise<TokenPair> {
    return this.tokenService.refresh(dto.refreshToken);
  }

  // RFC 7009: always return 204 so unknown tokens cannot be probed
  @Post('revoke')
  @HttpCode(HttpStatus.NO_CONTENT)
  async revoke(@Body() dto: RefreshTokenDTO): Promise<void> {
    await this.tokenService.revoke(dto.refreshToken);
  }
}
