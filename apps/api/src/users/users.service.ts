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

  /** Maps an entity to the shared `User` response shape (ISO timestamps, no internals). */
  private toResponse(user: User): UserResponse {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }
}
