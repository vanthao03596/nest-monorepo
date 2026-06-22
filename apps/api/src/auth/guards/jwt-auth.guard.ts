import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AuthenticatedRequest } from '../auth.types';
import { IS_PUBLIC_KEY } from '../public.decorator';
import { AccessTokenService } from '../token/access-token.service';

/**
 * Global authentication gate. For every non-`@Public()` route it verifies the
 * `Authorization: Bearer` access token and attaches the principal to the
 * request, so `@CurrentUser()` can expose it downstream. Guards enforce;
 * decorators expose.
 *
 * Phase 1 sets `request.user` ONLY. There is no tenant/workspace model yet, so
 * `request.tenantId` is intentionally left unset and `@TenantId()` unused — both
 * are wired in Phase 2 alongside the workspace-token flow.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly accessTokens: AccessTokenService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = this.extractBearerToken(request);
    if (!token) {
      throw new UnauthorizedException('Missing bearer token.');
    }

    let userId: string;
    try {
      ({ sub: userId } = await this.accessTokens.verify(token));
    } catch {
      // Bad signature, wrong token type, or expired — all 401, no detail leaked.
      throw new UnauthorizedException('Invalid or expired access token.');
    }

    request.user = { id: userId };
    // TODO(phase-2): once the workspace model exists, resolve the caller's
    // tenant from the (workspace-scoped) token and set `request.tenantId` here.
    return true;
  }

  /** Pulls the token out of a `Authorization: Bearer <token>` header. */
  private extractBearerToken(request: AuthenticatedRequest): string | null {
    const header = request.header('authorization');
    if (!header) {
      return null;
    }
    const [scheme, token] = header.split(' ');
    return scheme?.toLowerCase() === 'bearer' && token ? token : null;
  }
}
