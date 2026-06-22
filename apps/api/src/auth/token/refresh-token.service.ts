import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { v7 as uuidv7 } from 'uuid';
import { InvalidRefreshToken } from '../auth.exception';
import { RefreshToken } from '../entities/refresh-token.entity';
import { JwtTokenType, JwtWrapperService } from '../jwt/jwt-wrapper.service';
import { AccessTokenService } from './access-token.service';

/** Claims carried by a refresh token. `jti` is the `RefreshToken` row id. */
interface RefreshTokenPayload {
  sub: string;
  jti: string;
  exp: number;
}

/** A freshly issued refresh token plus its absolute expiry. */
export interface IssuedRefreshToken {
  token: string;
  expiresAt: Date;
}

/** The full pair produced by rotating a refresh token. */
export interface RotatedTokens {
  accessToken: string;
  accessTokenExpiresAt: Date;
  refreshToken: string;
}

const DEFAULT_REFRESH_TOKEN_TTL = '30d';

/**
 * Reuse grace window (ms). When a token is presented after its row was revoked,
 * we normally reject it as reuse. A short non-zero window tolerates the benign
 * race where a client fires two refreshes near-simultaneously (the second sees
 * the first's just-revoked row). Default 0 = off: any revoked token is rejected.
 * Raise it cautiously — it widens the slot in which a genuinely stolen token
 * still works.
 */
const REUSE_GRACE_WINDOW_MS = 0;

/**
 * Issues, verifies, rotates and revokes refresh tokens (Twenty-style). The
 * token itself is a stateless JWT, but every live token has a backing row, so
 * rotation and revocation are real server-side state — that is what makes
 * logout effective and token reuse detectable.
 */
@Injectable()
export class RefreshTokenService {
  private readonly ttl: string;

  constructor(
    @InjectRepository(RefreshToken)
    private readonly tokens: Repository<RefreshToken>,
    private readonly jwt: JwtWrapperService,
    private readonly accessTokens: AccessTokenService,
    config: ConfigService,
  ) {
    this.ttl =
      config.get<string>('REFRESH_TOKEN_EXPIRES_IN') ??
      DEFAULT_REFRESH_TOKEN_TTL;
  }

  /**
   * Mints a new refresh token: a row is created and a REFRESH JWT is signed
   * carrying `jti = row.id`. The PK is generated up front (instead of after
   * save) so it can be embedded as the `jti` before the token is signed; the
   * row's `expiresAt` is read back from the token so the two never disagree.
   */
  async issue(userId: string): Promise<IssuedRefreshToken> {
    const id = uuidv7();
    const token = await this.jwt.sign(
      JwtTokenType.REFRESH,
      { sub: userId, jti: id },
      { expiresIn: this.ttl },
    );
    const { exp } = this.jwt.decode<RefreshTokenPayload>(token);
    const expiresAt = new Date(exp * 1000);

    const row = this.tokens.create({ id, userId, expiresAt, revokedAt: null });
    await this.tokens.save(row);
    return { token, expiresAt };
  }

  /**
   * Verifies a refresh token and rotates it: the presented row is revoked and a
   * brand-new access+refresh pair is issued. Rejects (as `InvalidRefreshToken`)
   * if the signature is bad, the row is missing/expired, the subject mismatches,
   * or the token was already revoked (reuse — outside the grace window).
   */
  async verifyAndRotate(refreshToken: string): Promise<RotatedTokens> {
    const payload = await this.verifyOrThrow(refreshToken);

    const row = await this.tokens.findOneBy({ id: payload.jti });
    if (!row || row.userId !== payload.sub) {
      throw new InvalidRefreshToken();
    }
    if (row.expiresAt.getTime() <= this.now()) {
      throw new InvalidRefreshToken();
    }
    if (this.isReuse(row)) {
      // A revoked token came back: either genuine reuse/theft or a request that
      // raced past the grace window. Either way, reject.
      throw new InvalidRefreshToken();
    }

    // Rotate: burn the presented token, then mint a fresh pair.
    row.revokedAt = new Date(this.now());
    await this.tokens.save(row);

    const access = await this.accessTokens.issue(row.userId);
    const refresh = await this.issue(row.userId);
    return {
      accessToken: access.token,
      accessTokenExpiresAt: access.expiresAt,
      refreshToken: refresh.token,
    };
  }

  /**
   * Revokes the row behind a refresh token (used by logout). Idempotent and
   * tolerant: an unverifiable or already-revoked token is a no-op, so logging
   * out twice — or with a stale token — still "succeeds".
   */
  async revoke(refreshToken: string): Promise<void> {
    let payload: RefreshTokenPayload;
    try {
      payload = await this.jwt.verify<RefreshTokenPayload>(
        JwtTokenType.REFRESH,
        refreshToken,
      );
    } catch {
      return; // nothing actionable to revoke
    }

    const row = await this.tokens.findOneBy({ id: payload.jti });
    if (!row || row.revokedAt) {
      return;
    }
    row.revokedAt = new Date(this.now());
    await this.tokens.save(row);
  }

  /**
   * Revokes every still-active refresh token for a user (e.g. "log out all
   * sessions", or a forced reset). Not wired to a route yet, but the natural
   * companion to per-token revoke.
   */
  async revokeAllForUser(userId: string): Promise<void> {
    await this.tokens.update(
      { userId, revokedAt: IsNull() },
      { revokedAt: new Date(this.now()) },
    );
  }

  private async verifyOrThrow(token: string): Promise<RefreshTokenPayload> {
    try {
      return await this.jwt.verify<RefreshTokenPayload>(
        JwtTokenType.REFRESH,
        token,
      );
    } catch {
      throw new InvalidRefreshToken();
    }
  }

  private isReuse(row: RefreshToken): boolean {
    if (!row.revokedAt) {
      return false;
    }
    const elapsed = this.now() - row.revokedAt.getTime();
    return elapsed > REUSE_GRACE_WINDOW_MS;
  }

  /** Single clock source, easy to stub in tests. */
  private now(): number {
    return Date.now();
  }
}
