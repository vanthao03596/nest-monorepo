/**
 * Base class for every domain-level error.
 *
 * The domain speaks in business rules ("user not found", "email already in
 * use"), never in transport terms. So this file deliberately imports nothing
 * from `@nestjs/common`: services may throw these freely without coupling to
 * HTTP. Mapping a `code` onto a transport's status vocabulary is the job of each
 * module's own transport-layer filter (e.g. `UsersHttpExceptionFilter`), not the
 * domain.
 */
export abstract class DomainException extends Error {
  /** Stable, transport-agnostic identifier for this failure (e.g. USER_NOT_FOUND). */
  readonly code: string;

  /** Optional structured detail for logging/debugging (ids, emails, ...). Never returned to clients verbatim. */
  readonly context?: Record<string, unknown>;

  constructor(
    code: string,
    message: string,
    context?: Record<string, unknown>,
  ) {
    super(message);
    // Use the concrete subclass name in stack traces instead of "Error".
    this.name = new.target.name;
    this.code = code;
    this.context = context;
  }
}
