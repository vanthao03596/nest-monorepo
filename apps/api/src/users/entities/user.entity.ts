import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';

@Entity('users')
export class User extends BaseEntity {
  @Index({ unique: true })
  @Column({ type: 'varchar', length: 255 })
  email: string;

  @Column({ type: 'varchar', length: 120 })
  name: string;

  // bcrypt hash of the user's password. `select: false` keeps it out of every
  // default query so it can never accidentally leak through a `find` or the
  // `toResponse` mapper — the auth flow opts it in explicitly via `addSelect`.
  @Column({ type: 'varchar', select: false })
  passwordHash: string;
}
