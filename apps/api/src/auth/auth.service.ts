import { Injectable } from '@nestjs/common';
import type { AuthSession, AuthTokens, Login, Register } from '@repo/shared';
import { User } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import { EmailAlreadyRegistered, InvalidCredentials } from './auth.exception';
import { comparePassword, hashPassword } from './password.util';
import { AccessTokenService } from './token/access-token.service';
import { RefreshTokenService } from './token/refresh-token.service';

/**
 * Orchestrates the user-auth flows. It owns the *policy* (when credentials are
 * valid, what a successful auth returns) and delegates the *mechanics*: user
 * persistence to `UsersService`, token minting/rotation to the token services.
 */
@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly accessTokens: AccessTokenService,
    private readonly refreshTokens: RefreshTokenService,
  ) {}

  /**
   * Registers a new user and logs them in (returns tokens immediately). The
   * upfront existence check yields a precise `EMAIL_ALREADY_REGISTERED`; the
   * unique index is still the real guard against the (rare) concurrent-signup
   * race, surfacing there as the Users-domain conflict.
   */
  async register(input: Register): Promise<AuthSession> {
    const existing = await this.users.findByEmail(input.email);
    if (existing) {
      throw new EmailAlreadyRegistered({ email: input.email });
    }

    const passwordHash = await hashPassword(input.password);
    const user = await this.users.createWithPassword({
      email: input.email,
      name: input.name,
      passwordHash,
    });
    return this.startSession(user);
  }

  /**
   * Verifies credentials and starts a session. Any failure — unknown email or
   * wrong password — throws the same generic `InvalidCredentials`, so the
   * response never reveals whether an email is registered.
   */
  async login(input: Login): Promise<AuthSession> {
    const user = await this.users.findByEmailWithPassword(input.email);
    if (!user) {
      throw new InvalidCredentials();
    }
    const ok = await comparePassword(input.password, user.passwordHash);
    if (!ok) {
      throw new InvalidCredentials();
    }
    return this.startSession(user);
  }

  /** Rotates a refresh token into a fresh token pair. */
  refresh(refreshToken: string): Promise<AuthTokens> {
    return this.refreshTokens.verifyAndRotate(refreshToken).then((rotated) => ({
      accessToken: rotated.accessToken,
      refreshToken: rotated.refreshToken,
      expiresAt: rotated.accessTokenExpiresAt.toISOString(),
    }));
  }

  /** Revokes the given refresh token (logout). Idempotent — see the service. */
  logout(refreshToken: string): Promise<void> {
    return this.refreshTokens.revoke(refreshToken);
  }

  /** Issues a fresh access+refresh pair for a user and shapes the response. */
  private async startSession(user: User): Promise<AuthSession> {
    const access = await this.accessTokens.issue(user.id);
    const refresh = await this.refreshTokens.issue(user.id);
    const tokens: AuthTokens = {
      accessToken: access.token,
      refreshToken: refresh.token,
      // `expiresAt` tracks the access token: it is what the client watches to
      // know when to refresh. The refresh token's own (longer) expiry is
      // server-side state.
      expiresAt: access.expiresAt.toISOString(),
    };
    return { tokens, user: this.users.toResponse(user) };
  }
}
