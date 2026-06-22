import { z } from "zod";

/** Route param schema for endpoints that take a UUID id, e.g. `GET /users/:id`. */
export const UuidParamSchema = z
  .object({
    id: z.uuid().describe("Resource id (UUID v7)"),
  })
  .meta({ id: "UuidParam" });

export type UuidParam = z.infer<typeof UuidParamSchema>;
