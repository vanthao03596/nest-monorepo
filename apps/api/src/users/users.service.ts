import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import type {
  CreateUser,
  UpdateUser,
  User as UserResponse,
} from '@repo/shared';
import { User } from './entities/user.entity';
import { EmailAlreadyInUse, UserNotFound } from './users.exception';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly users: Repository<User>,
  ) {}

  async create(input: CreateUser): Promise<UserResponse> {
    const user = this.users.create(input);
    try {
      const saved = await this.users.save(user);
      return this.toResponse(saved);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error as { code?: string }).code === '23505'
      ) {
        throw new EmailAlreadyInUse({ email: input.email });
      }
      throw error;
    }
  }

  /**
   * Creates a user with a pre-computed password hash. Separate from `create`
   * because the public `CreateUser` contract intentionally has no password
   * field — credential handling lives in the auth module, which hashes the
   * plaintext and calls this. Returns the entity (auth needs the id to mint
   * tokens); the same unique-email guard as `create` applies.
   */
  async createWithPassword(input: {
    email: string;
    name: string;
    passwordHash: string;
  }): Promise<User> {
    const user = this.users.create(input);
    try {
      return await this.users.save(user);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error as { code?: string }).code === '23505'
      ) {
        throw new EmailAlreadyInUse({ email: input.email });
      }
      throw error;
    }
  }

  /** Lightweight existence/identity lookup by email (no password loaded). */
  findByEmail(email: string): Promise<User | null> {
    return this.users.findOneBy({ email });
  }

  /**
   * Loads a user together with the normally-excluded `passwordHash`, for
   * credential verification during login. `passwordHash` is `select: false`, so
   * it must be opted back in explicitly here.
   */
  findByEmailWithPassword(email: string): Promise<User | null> {
    return this.users
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email })
      .getOne();
  }

  async findAll(): Promise<UserResponse[]> {
    // TODO(multi-tenant): once requests carry tenant context (JwtAuthGuard sets
    // request.tenantId, exposed via @TenantId()), scope reads/writes by tenant
    // here and below, e.g. `this.users.findBy({ tenantId })`. Not wired this
    // round — the guard only establishes the context.
    const found = await this.users.find();
    return found.map((user) => this.toResponse(user));
  }

  async findOne(id: string): Promise<UserResponse> {
    const user = await this.users.findOneBy({ id });
    if (!user) {
      throw new UserNotFound({ id });
    }
    return this.toResponse(user);
  }

  async update(id: string, input: UpdateUser): Promise<UserResponse> {
    const user = await this.users.preload({ id, ...input });
    if (!user) {
      throw new UserNotFound({ id });
    }
    const saved = await this.users.save(user);
    return this.toResponse(saved);
  }

  async remove(id: string): Promise<void> {
    const result = await this.users.delete(id);
    if (!result.affected) {
      throw new UserNotFound({ id });
    }
  }

  /**
   * Maps an entity to the shared `User` response shape (ISO timestamps, no
   * internals). Public because the auth module reuses it as the canonical
   * entity -> public-user projection; it never reads `passwordHash`.
   */
  toResponse(user: User): UserResponse {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }
}
