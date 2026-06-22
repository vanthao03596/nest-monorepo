import type { Request } from 'express';

/**
 * The authenticated principal placed on the request by `JwtAuthGuard`.
 * Intentionally minimal for now; grows as Ory introspection surfaces claims.
 */
export interface AuthUser {
  id: string;
}

/**
 * Express request after `JwtAuthGuard` has run. `user` is set for every
 * authenticated request; the param decorators assert its presence at the point
 * of use (it is optional here only because `@Public()` routes skip the guard).
 *
 * TODO(phase-2): `tenantId` is intentionally left in place but never set yet —
 * Phase 1 is pure user auth with no workspace/tenant model. The guard will
 * populate it (and `@TenantId()` will surface it) once the workspace-token flow
 * lands in Phase 2.
 */
export type AuthenticatedRequest = Request & {
  user?: AuthUser;
  tenantId?: string;
};
