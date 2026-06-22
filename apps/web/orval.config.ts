import { defineConfig } from "orval";

/**
 * Generates a typed client + TanStack Query hooks from the API's OpenAPI spec.
 *
 * The spec is produced by the api app: `pnpm --filter api openapi`
 * (or `pnpm codegen` from the root, which chains both steps).
 *
 * Output lands in `api/` and is treated as a build artifact (gitignored,
 * excluded from lint).
 */
export default defineConfig({
  api: {
    input: {
      target: "../api/openapi.json",
    },
    output: {
      mode: "tags-split",
      target: "api/generated.ts",
      schemas: "api/model",
      client: "react-query",
      httpClient: "fetch",
      clean: true,
      indexFiles: true,
      override: {
        mutator: {
          path: "./lib/custom-fetch.ts",
          name: "customFetch",
        },
        query: {
          // Let orval classify by HTTP method: GET -> useQuery, the rest -> useMutation.
          version: 5,
        },
      },
    },
  },
});
