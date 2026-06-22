import { Injectable, Logger } from '@nestjs/common';
import type { Response } from 'express';
import { DomainException } from './domain.exception';

/**
 * Writes a `DomainException` to an HTTP response in one normalized shape, shared
 * by every module's exception filter.
 *
 * Deciding which status a `code` deserves belongs to the module that owns the
 * code — so that knowledge lives in each module's filter, not here. This service
 * stays module-agnostic (it imports no module's codes) and owns only two things:
 * the wire format and the logging policy. That lets `common` remain a leaf any
 * feature module can depend on.
 */
@Injectable()
export class HttpExceptionHandlerService {
  private readonly logger = new Logger(HttpExceptionHandlerService.name);

  /**
   * Sends `{ statusCode, code, message }` with the status the caller decided.
   * `context` is logged for diagnostics but never serialized — it may carry
   * internals (ids, emails) that must not reach the client.
   */
  handleError(
    exception: DomainException,
    response: Response,
    statusCode: number,
  ): void {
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
