import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import type {
  CreateUser,
  UpdateUser,
  User as UserResponse,
} from '@repo/shared';
import { User } from './entities/user.entity';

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
        throw new ConflictException('Email already in use');
      }
      throw error;
    }
  }

  async findAll(): Promise<UserResponse[]> {
    const found = await this.users.find();
    return found.map((user) => this.toResponse(user));
  }

  async findOne(id: string): Promise<UserResponse> {
    const user = await this.users.findOneBy({ id });
    if (!user) {
      throw new NotFoundException(`User ${id} not found`);
    }
    return this.toResponse(user);
  }

  async update(id: string, input: UpdateUser): Promise<UserResponse> {
    const user = await this.users.preload({ id, ...input });
    if (!user) {
      throw new NotFoundException(`User ${id} not found`);
    }
    const saved = await this.users.save(user);
    return this.toResponse(saved);
  }

  async remove(id: string): Promise<void> {
    const result = await this.users.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`User ${id} not found`);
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
