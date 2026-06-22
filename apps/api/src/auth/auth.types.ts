import type { Request } from 'express';

/**
 * The authenticated principal placed on the request by `JwtAuthGuard`.
 * Intentionally minimal for now; grows as Ory introspection surfaces claims.
 */
export interface AuthUser {
  id: string;
}

/**
 * Express request after `JwtAuthGuard` has run. `user`/`tenantId` are optional
 * at the type level because the guard may have been bypassed (`@Public()`); the
 * param decorators assert their presence at the point of use.
 */
export type AuthenticatedRequest = Request & {
  user?: AuthUser;
  tenantId?: string;
};
