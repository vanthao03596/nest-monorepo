import { createZodDto } from 'nestjs-zod';
import {
  AuthSessionSchema,
  AuthTokensSchema,
  LoginSchema,
  RefreshTokenSchema,
  RegisterSchema,
} from '@repo/shared';

/**
 * DTOs are built from the shared Zod schemas, so request validation (via the
 * global ZodValidationPipe) and the generated OpenAPI both derive from the exact
 * same source of truth as the frontend. See `users/dto/user.dto.ts`.
 */
export class RegisterDto extends createZodDto(RegisterSchema) {}
export class LoginDto extends createZodDto(LoginSchema) {}
export class RefreshTokenDto extends createZodDto(RefreshTokenSchema) {}
export class AuthTokensDto extends createZodDto(AuthTokensSchema) {}
export class AuthSessionDto extends createZodDto(AuthSessionSchema) {}
