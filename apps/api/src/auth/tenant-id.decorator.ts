import {
  createParamDecorator,
  ExecutionContext,
  InternalServerErrorException,
} from '@nestjs/common';
import type { AuthenticatedRequest } from './auth.types';

/**
 * Exposes `request.tenantId` to handlers as `@TenantId()`.
 *
 * Like `@CurrentUser`, this only surfaces what a guard already established. A
 * missing tenant is a wiring bug (the guard didn't run), not an auth failure,
 * hence 500 rather than 401/403.
 */
export const TenantId = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string => {
    const { tenantId } = ctx.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!tenantId) {
      throw new InternalServerErrorException(
        'Request has no tenant context; expected JwtAuthGuard to set it.',
      );
    }
    return tenantId;
  },
);
