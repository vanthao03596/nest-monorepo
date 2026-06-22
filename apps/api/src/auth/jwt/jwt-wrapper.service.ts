import { createHmac } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';

/**
 * The kinds of JWT this app mints. Each type signs/verifies with its OWN
 * derived secret (see `secretFor`), so a token of one type can never be
 * accepted where another is expected — e.g. an access token replayed at the
 * refresh endpoint fails the signature check, not just a claim check.
 */
export enum JwtTokenType {
  ACCESS = 'ACCESS',
  REFRESH = 'REFRESH',
}

interface SignOptions {
  /** Lifetime, as an `ms`-style string ('15m', '30d') or seconds number. */
  expiresIn: string | number;
}

/**
 * Central wrapper around `@nestjs/jwt` (Twenty-style). All signing/verifying in
 * the app funnels through here so the per-type secret derivation and algorithm
 * choice live in exactly one place.
 *
 * HS256 for now. RS256/JWKS extension point: see `secretFor` / `sign` / `verify`.
 */
@Injectable()
export class JwtWrapperService {
  private readonly baseSecret: string;

  constructor(
    private readonly jwt: JwtService,
    config: ConfigService,
  ) {
    const secret = config.get<string>('AUTH_JWT_SECRET');
    if (!secret) {
      throw new Error(
        'AUTH_JWT_SECRET is not set — refusing to sign tokens with an empty secret.',
      );
    }
    this.baseSecret = secret;
  }

  /**
   * Derives a stable, per-type signing secret as HMAC-SHA256(baseSecret, type).
   * Distinct types yield distinct secrets, which is what makes cross-type replay
   * impossible. Deterministic, so verification re-derives the same value.
   */
  private secretFor(type: JwtTokenType): string {
    return createHmac('sha256', this.baseSecret).update(type).digest('hex');
  }

  /**
   * Signs `payload` as a `type` token.
   *
   * RS256/JWKS extension point: when we need cross-service verification, branch
   * here on `type` (or config) to sign with a private key instead — pass
   * `{ algorithm: 'RS256', privateKey }` and drop the symmetric `secret`. The
   * `secretFor` derivation stays the per-type *key selector*.
   */
  sign(
    type: JwtTokenType,
    payload: Record<string, unknown>,
    options: SignOptions,
  ): Promise<string> {
    return this.jwt.signAsync(payload, {
      secret: this.secretFor(type),
      algorithm: 'HS256',
      // jsonwebtoken accepts any `ms`-style string at runtime, but its types
      // narrow to the `ms` template-literal `StringValue`. We take an env-driven
      // string, so cast here — the single seam where the friendly type meets the
      // library's stricter one.
      expiresIn: options.expiresIn as JwtSignOptions['expiresIn'],
    });
  }

  /**
   * Verifies a `type` token's signature + expiry and returns its typed payload.
   * Throws (`TokenExpiredError` / `JsonWebTokenError`) on any failure — callers
   * translate that into the right domain error (401 / invalid refresh token).
   *
   * RS256/JWKS extension point: swap `secret` for `publicKey` (fetched from the
   * issuer's JWKS) and `algorithms: ['RS256']` to verify tokens signed elsewhere.
   */
  verify<T extends object>(type: JwtTokenType, token: string): Promise<T> {
    return this.jwt.verifyAsync<T>(token, {
      secret: this.secretFor(type),
      algorithms: ['HS256'],
    });
  }

  /**
   * Decodes WITHOUT verifying. Only safe to call on a token we just signed (or
   * already verified) — used to read the `exp` claim back so callers can report
   * an absolute expiry without re-parsing the duration string.
   */
  decode<T extends object>(token: string): T {
    return this.jwt.decode<T>(token);
  }
}
