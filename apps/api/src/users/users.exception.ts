import { DomainException } from '../common/exceptions/domain.exception';

/**
 * Stable error codes for the Users domain. These are part of the API contract
 * (the HTTP filter maps them to status codes; clients may switch on them), so
 * treat the values as append-only.
 */
export const UserErrorCode = {
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  EMAIL_ALREADY_IN_USE: 'EMAIL_ALREADY_IN_USE',
} as const;

export type UserErrorCode = (typeof UserErrorCode)[keyof typeof UserErrorCode];

/**
 * Base for every Users-domain error. Two reasons it exists:
 *  - it lets the module's filter `@Catch(UsersException)` — scoping that filter
 *    to this module without it knowing about (or catching) other domains' errors;
 *  - it narrows `code` from the base `string` to this module's `UserErrorCode`,
 *    so the filter can `switch` over the codes exhaustively.
 *
 * `declare` re-types the inherited property at the type level only. A normal
 * field re-declaration would (under `useDefineForClassFields`) emit an
 * initializer that runs after `super()` and reset `code` to `undefined`.
 */
export abstract class UsersException extends DomainException {
  declare readonly code: UserErrorCode;

  constructor(
    code: UserErrorCode,
    message: string,
    context?: Record<string, unknown>,
  ) {
    super(code, message, context);
  }
}

/** Raised when a user lookup by id finds nothing. Maps to 404 at the HTTP edge. */
export class UserNotFound extends UsersException {
  constructor(context: { id: string }) {
    super(
      UserErrorCode.USER_NOT_FOUND,
      `User ${context.id} not found`,
      context,
    );
  }
}

/** Raised when creating/updating a user collides on the unique email. Maps to 409. */
export class EmailAlreadyInUse extends UsersException {
  constructor(context: { email: string }) {
    super(
      UserErrorCode.EMAIL_ALREADY_IN_USE,
      `Email ${context.email} is already in use`,
      context,
    );
  }
}
