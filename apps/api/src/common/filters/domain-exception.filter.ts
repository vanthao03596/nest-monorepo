import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import { DomainException } from '../exceptions/domain.exception';
import { UserErrorCode } from '../../users/users.exception';

/**
 * The single seam where domain errors become HTTP. Everything above this line
 * (services, domain exceptions) stays transport-agnostic; this filter owns the
 * `code -> status` mapping and the normalized error body shape.
 *
 * `@Catch(DomainException)` scopes the filter to domain errors only, so any
 * other throwable (HttpException, a raw Error, ...) still falls through to
 * Nest's built-in exception handling untouched.
 */
@Catch(DomainException)
export class DomainExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(DomainExceptionFilter.name);

  /** Domain error code -> HTTP status. Unmapped codes fall back to 400. */
  private static readonly statusByCode: Record<string, HttpStatus> = {
    [UserErrorCode.USER_NOT_FOUND]: HttpStatus.NOT_FOUND,
    [UserErrorCode.EMAIL_ALREADY_IN_USE]: HttpStatus.CONFLICT,
  };

  catch(exception: DomainException, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const statusCode =
      DomainExceptionFilter.statusByCode[exception.code] ??
      HttpStatus.BAD_REQUEST;

    // Keep `context` out of the response (it may hold internals) but record it.
    this.logger.debug(
      `${exception.code}: ${exception.message}`,
      exception.context,
    );

    response.status(statusCode).json({
      statusCode,
      code: exception.code,
      message: exception.message,
    });
  }
}
