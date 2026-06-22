import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AuthenticatedRequest } from './auth.types';
import { IS_PUBLIC_KEY } from './public.decorator';

/**
 * Global authentication gate. It resolves the caller's identity + tenant and
 * attaches them to the request so `@CurrentUser()` / `@TenantId()` can expose
 * them downstream. Guards enforce; decorators expose.
 *
 * Token verification is stubbed for now — see `resolvePrincipal`.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const { userId, tenantId } = this.resolvePrincipal(request);
    request.user = { id: userId };
    request.tenantId = tenantId;
    return true;
  }

  /**
   * Resolves the caller from the request.
   *
   * TODO(ory): replace this stub with Ory Hydra token introspection. Read the
   * `Authorization: Bearer <token>` header, call Hydra's introspection endpoint
   * (or verify the JWT against Hydra's JWKS), reject inactive/expired tokens
   * with `UnauthorizedException`, and map the returned subject + tenant claim
   * onto `{ userId, tenantId }`.
   *
   * Until then we trust the `x-user-id` / `x-tenant-id` headers so the
   * auth -> context flow works end-to-end in local dev. This is NOT secure and
   * must not ship.
   */
  private resolvePrincipal(request: AuthenticatedRequest): {
    userId: string;
    tenantId: string;
  } {
    const userId = request.header('x-user-id');
    const tenantId = request.header('x-tenant-id');
    if (!userId || !tenantId) {
      throw new UnauthorizedException(
        'Missing auth context (stub expects x-user-id and x-tenant-id headers).',
      );
    }
    return { userId, tenantId };
  }
}
