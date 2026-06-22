import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';
import { HttpExceptionHandlerService } from '../../common/exceptions/http-exception-handler.service';
import { assertUnreachable } from '../../common/utils/assert-unreachable';
import { AuthErrorCode, AuthException } from '../auth.exception';

/**
 * Translates Auth-domain errors into HTTP, mirroring `UsersHttpExceptionFilter`:
 * the module that defines the codes also owns their `code -> status` mapping, so
 * `common` never imports `auth`. `@Catch(AuthException)` scopes this filter to
 * this module's errors; everything else falls through to Nest's defaults. Wire
 * format and logging are delegated to `HttpExceptionHandlerService`.
 */
@Catch(AuthException)
export class AuthHttpExceptionFilter implements ExceptionFilter {
  constructor(private readonly handler: HttpExceptionHandlerService) {}

  catch(exception: AuthException, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    this.handler.handleError(
      exception,
      response,
      this.statusFor(exception.code),
    );
  }

  /** The Auth module's own contract: each error code's HTTP status. */
  private statusFor(code: AuthErrorCode): HttpStatus {
    switch (code) {
      case AuthErrorCode.INVALID_CREDENTIALS:
      case AuthErrorCode.INVALID_REFRESH_TOKEN:
        return HttpStatus.UNAUTHORIZED;
      case AuthErrorCode.EMAIL_ALREADY_REGISTERED:
        return HttpStatus.CONFLICT;
      default:
        // Adding an AuthErrorCode without a case here fails to compile.
        return assertUnreachable(code);
    }
  }
}
