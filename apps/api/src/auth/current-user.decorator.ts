import {
  createParamDecorator,
  ExecutionContext,
  InternalServerErrorException,
} from '@nestjs/common';
import type { AuthenticatedRequest, AuthUser } from './auth.types';

/**
 * Exposes `request.user` to handlers as `@CurrentUser()`.
 *
 * Decorators expose context, guards enforce it. A missing user here means
 * `JwtAuthGuard` never ran for this route (a wiring bug), so we fail loudly
 * with 500 rather than authenticate from a param decorator.
 */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser => {
    const { user } = ctx.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!user) {
      throw new InternalServerErrorException(
        'Request has no authenticated user; expected JwtAuthGuard to set it.',
      );
    }
    return user;
  },
);
