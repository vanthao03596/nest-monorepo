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

/** Raised when a user lookup by id finds nothing. Maps to 404 at the HTTP edge. */
export class UserNotFound extends DomainException {
  constructor(context: { id: string }) {
    super(
      UserErrorCode.USER_NOT_FOUND,
      `User ${context.id} not found`,
      context,
    );
  }
}

/** Raised when creating/updating a user collides on the unique email. Maps to 409. */
export class EmailAlreadyInUse extends DomainException {
  constructor(context: { email: string }) {
    super(
      UserErrorCode.EMAIL_ALREADY_IN_USE,
      `Email ${context.email} is already in use`,
      context,
    );
  }
}
