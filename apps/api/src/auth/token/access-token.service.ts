import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtTokenType, JwtWrapperService } from '../jwt/jwt-wrapper.service';

/** Claims carried by an access token. Kept minimal on purpose. */
export interface AccessTokenPayload {
  /** Subject: the user id. */
  sub: string;
  /** Expiry, epoch seconds (set by the signer). */
  exp: number;
}

/** A freshly issued access token plus its absolute expiry. */
export interface IssuedAccessToken {
  token: string;
  expiresAt: Date;
}

const DEFAULT_ACCESS_TOKEN_TTL = '15m';

/**
 * Issues and verifies stateless ACCESS JWTs. "Stateless" means nothing is
 * stored server-side: the signature + `exp` are the whole contract, so the
 * guard can authorize a request without a DB hit.
 *
 * Phase 1 carries only `{ sub }`. Tenant/workspace claims are deferred to Phase
 * 2 (the workspace-token flow), so nothing here knows about tenancy yet.
 */
@Injectable()
export class AccessTokenService {
  private readonly ttl: string;

  constructor(
    private readonly jwt: JwtWrapperService,
    config: ConfigService,
  ) {
    this.ttl =
      config.get<string>('ACCESS_TOKEN_EXPIRES_IN') ?? DEFAULT_ACCESS_TOKEN_TTL;
  }

  async issue(userId: string): Promise<IssuedAccessToken> {
    const token = await this.jwt.sign(
      JwtTokenType.ACCESS,
      { sub: userId },
      { expiresIn: this.ttl },
    );
    // Read `exp` back from the token we just signed so the reported expiry
    // matches the JWT exactly, without re-parsing the TTL duration ourselves.
    const { exp } = this.jwt.decode<AccessTokenPayload>(token);
    return { token, expiresAt: new Date(exp * 1000) };
  }

  /** Verifies signature + expiry, returning the claims. Throws on any failure. */
  verify(token: string): Promise<AccessTokenPayload> {
    return this.jwt.verify<AccessTokenPayload>(JwtTokenType.ACCESS, token);
  }
}
