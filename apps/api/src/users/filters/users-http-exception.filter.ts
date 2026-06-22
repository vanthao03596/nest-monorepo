import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';
import { HttpExceptionHandlerService } from '../../common/exceptions/http-exception-handler.service';
import { assertUnreachable } from '../../common/utils/assert-unreachable';
import { UserErrorCode, UsersException } from '../users.exception';

/**
 * Translates Users-domain errors into HTTP. Ownership is deliberately inverted
 * from a central filter: the module that defines the codes also maps them, so
 * `common` never has to import `users`.
 *
 * `@Catch(UsersException)` scopes the filter to this module's errors only —
 * other domains' exceptions (and raw `Error`s, `HttpException`s, ...) fall
 * through to Nest's default handling. The wire format and logging are delegated
 * to `HttpExceptionHandlerService`; this filter owns only the `code -> status`
 * decision.
 */
@Catch(UsersException)
export class UsersHttpExceptionFilter implements ExceptionFilter {
  constructor(private readonly handler: HttpExceptionHandlerService) {}

  catch(exception: UsersException, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    this.handler.handleError(
      exception,
      response,
      this.statusFor(exception.code),
    );
  }

  /** The Users module's own contract: each error code's HTTP status. */
  private statusFor(code: UserErrorCode): HttpStatus {
    switch (code) {
      case UserErrorCode.USER_NOT_FOUND:
        return HttpStatus.NOT_FOUND;
      case UserErrorCode.EMAIL_ALREADY_IN_USE:
        return HttpStatus.CONFLICT;
      default:
        // Adding a UserErrorCode without a case here fails to compile.
        return assertUnreachable(code);
    }
  }
}
