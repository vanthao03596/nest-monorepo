import { createZodDto } from 'nestjs-zod';
import {
  CreateUserSchema,
  UpdateUserSchema,
  UserSchema,
  UuidParamSchema,
} from '@repo/shared';

/**
 * DTOs are built from the shared Zod schemas, so request validation
 * (via the global ZodValidationPipe) and the generated OpenAPI schema both
 * derive from the exact same source of truth as the frontend.
 */
export class UserDto extends createZodDto(UserSchema) {}
export class CreateUserDto extends createZodDto(CreateUserSchema) {}
export class UpdateUserDto extends createZodDto(UpdateUserSchema) {}
export class UuidParamDto extends createZodDto(UuidParamSchema) {}
