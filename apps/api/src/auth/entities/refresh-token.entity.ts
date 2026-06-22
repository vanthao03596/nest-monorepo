import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';

/**
 * One row per issued refresh token (Twenty-style DB-backed rotation). The raw
 * JWT is never stored — only this record. The token's `jti` claim equals this
 * row's `id`, so verifying a refresh token means: check the signature, then load
 * the row by `jti` and confirm it is neither expired nor revoked.
 *
 * Rotation revokes the presented row and inserts a fresh one, which makes reuse
 * of an old token detectable (its row is already revoked).
 */
@Entity('refresh_tokens')
export class RefreshToken extends BaseEntity {
  @Index()
  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'timestamptz' })
  expiresAt: Date;

  /** Set when the token is rotated or explicitly revoked (logout). */
  @Column({ type: 'timestamptz', nullable: true })
  revokedAt: Date | null;
}
