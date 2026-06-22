import { z } from "zod";
import { UserSchema } from "./user";

/**
 * Auth contracts shared by backend (DTOs + validation + OpenAPI) and frontend
 * (types + generated orval hooks). Like the rest of `@repo/shared`, these Zod
 * schemas are the single source of truth — the NestJS DTOs are built from them
 * via `createZodDto`, so the wire shape can never drift between the two sides.
 */

/** Strong-password rule reused wherever a new password is accepted. */
const PasswordSchema = z
  .string()
  .min(8)
  .regex(/[A-Za-z]/, "Password must contain at least one letter")
  .regex(/[0-9]/, "Password must contain at least one number")
  .describe("Min 8 chars, at least one letter and one number");

export const RegisterSchema = z
  .object({
    email: z.email().describe("Unique email address"),
    name: z.string().min(1).max(120).describe("Display name"),
    password: PasswordSchema,
  })
  .meta({ id: "Register" });

export const LoginSchema = z
  .object({
    email: z.email().describe("Account email"),
    // Login does not re-impose the strength rule: it only checks what was
    // stored. Re-validating here would leak the policy and reject legacy users.
    password: z.string().min(1).describe("Account password"),
  })
  .meta({ id: "Login" });

/** Body carrying a refresh token, used by both `POST /auth/refresh` and `/logout`. */
export const RefreshTokenSchema = z
  .object({
    refreshToken: z.string().min(1).describe("A valid refresh token"),
  })
  .meta({ id: "RefreshToken" });

/**
 * The token pair returned by the auth flows. `expiresAt` is the ACCESS token's
 * expiry (ISO-8601), so the client knows when to refresh; the refresh token has
 * its own, longer lifetime tracked server-side.
 */
export const AuthTokensSchema = z
  .object({
    accessToken: z.string().describe("Short-lived bearer token (JWT)"),
    refreshToken: z.string().describe("Long-lived token used to mint new pairs"),
    expiresAt: z.iso
      .datetime()
      .describe("Access token expiry (ISO-8601)"),
  })
  .meta({ id: "AuthTokens" });

/** Register/login response: the freshly issued tokens plus the public user. */
export const AuthSessionSchema = z
  .object({
    tokens: AuthTokensSchema,
    user: UserSchema,
  })
  .meta({ id: "AuthSession" });

export type Register = z.infer<typeof RegisterSchema>;
export type Login = z.infer<typeof LoginSchema>;
export type RefreshToken = z.infer<typeof RefreshTokenSchema>;
export type AuthTokens = z.infer<typeof AuthTokensSchema>;
export type AuthSession = z.infer<typeof AuthSessionSchema>;
