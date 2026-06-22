import { SetMetadata } from '@nestjs/common';

/** Reflector metadata key marking a route (or controller) as public. */
export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Marks a route or controller as public so the global `JwtAuthGuard` lets it
 * through without a token — e.g. health checks or the future login endpoint.
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
