import { DomainException } from '../common/exceptions/domain.exception';

/**
 * Stable error codes for the Auth domain. Part of the API contract (the HTTP
 * filter maps them to status codes; clients may switch on them), so treat the
 * values as append-only.
 */
export const AuthErrorCode = {
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  EMAIL_ALREADY_REGISTERED: 'EMAIL_ALREADY_REGISTERED',
  INVALID_REFRESH_TOKEN: 'INVALID_REFRESH_TOKEN',
} as const;

export type AuthErrorCode = (typeof AuthErrorCode)[keyof typeof AuthErrorCode];

/**
 * Base for every Auth-domain error — same shape and rationale as
 * `UsersException`: it lets the module's filter `@Catch(AuthException)` without
 * catching other domains' errors, and narrows `code` to `AuthErrorCode` so the
 * filter can `switch` over it exhaustively.
 *
 * `declare` re-types the inherited `code` at the type level only (a real field
 * re-declaration would, under `useDefineForClassFields`, reset it to undefined
 * after `super()`).
 */
export abstract class AuthException extends DomainException {
  declare readonly code: AuthErrorCode;

  constructor(
    code: AuthErrorCode,
    message: string,
    context?: Record<string, unknown>,
  ) {
    super(code, message, context);
  }
}

/**
 * Raised on any failed login. The message is deliberately generic and the same
 * whether the email is unknown or the password is wrong — revealing which would
 * let an attacker enumerate registered accounts. Maps to 401.
 */
export class InvalidCredentials extends AuthException {
  constructor() {
    super(AuthErrorCode.INVALID_CREDENTIALS, 'Invalid email or password');
  }
}

/** Raised when registering an email that already exists. Maps to 409. */
export class EmailAlreadyRegistered extends AuthException {
  constructor(context: { email: string }) {
    super(
      AuthErrorCode.EMAIL_ALREADY_REGISTERED,
      `Email ${context.email} is already registered`,
      context,
    );
  }
}

/**
 * Raised when a refresh token is missing, malformed, expired, already revoked,
 * or otherwise unusable (including detected reuse). Maps to 401.
 */
export class InvalidRefreshToken extends AuthException {
  constructor() {
    super(
      AuthErrorCode.INVALID_REFRESH_TOKEN,
      'Invalid or expired refresh token',
    );
  }
}
