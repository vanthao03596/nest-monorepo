import { z } from "zod";

/**
 * Canonical User shape at the API boundary. This is the single source of truth
 * shared by the backend (DTO + validation + OpenAPI) and the frontend (types).
 *
 * Timestamps are ISO-8601 strings, not `Date`: Zod 4's `toJSONSchema` (used by
 * nestjs-zod to feed Swagger) cannot represent `z.date()`, and JSON has no date
 * type anyway.
 */
export const UserSchema = z
  .object({
    id: z.uuid().describe("User id (UUID v7)"),
    email: z.email().describe("Unique email address"),
    name: z.string().min(1).max(120).describe("Display name"),
    createdAt: z.iso.datetime().describe("Creation timestamp (ISO-8601)"),
    updatedAt: z.iso.datetime().describe("Last update timestamp (ISO-8601)"),
  })
  .meta({ id: "User" });

export const CreateUserSchema = UserSchema.pick({
  email: true,
  name: true,
}).meta({ id: "CreateUser" });

export const UpdateUserSchema = CreateUserSchema.partial().meta({
  id: "UpdateUser",
});

export type User = z.infer<typeof UserSchema>;
export type CreateUser = z.infer<typeof CreateUserSchema>;
export type UpdateUser = z.infer<typeof UpdateUserSchema>;
