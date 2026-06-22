# nest-monorepo

Turborepo + pnpm monorepo: a NestJS API and a Vite + React web app sharing a
Zod-first, type-safe API contract.

## What's inside

| Package                   | Description                                          |
| ------------------------- | ---------------------------------------------------- |
| `apps/api`                | NestJS 11 API (port 3001, Swagger UI at `/docs`)     |
| `apps/web`                | Vite 8 + React 19 app (port 3000)                    |
| `@repo/shared`            | Zod schemas / types shared by `api` and `web`        |
| `@repo/ui`                | Shared React component library                       |
| `@repo/eslint-config`     | Shared ESLint configs                                |
| `@repo/typescript-config` | Shared `tsconfig` bases                              |

Requirements: Node `>=20`, pnpm `9`, Docker (for Postgres).

## Getting started

```sh
pnpm install
docker compose up -d                 # Postgres
cp apps/api/.env.example apps/api/.env
pnpm --filter api migration:run      # set up schema
pnpm dev                             # run all apps
```

API: http://localhost:3001 (docs at `/docs`) · Web: http://localhost:3000

## Scripts (run from root)

| Command             | Description                                       |
| ------------------- | ------------------------------------------------- |
| `pnpm dev`          | Run all apps in watch mode                        |
| `pnpm build`        | Build everything                                  |
| `pnpm lint`         | Lint all packages                                 |
| `pnpm check-types`  | Type-check all packages                           |
| `pnpm codegen`      | Emit API OpenAPI spec, then generate the web client |

Target one app with a filter, e.g. `pnpm --filter web dev`.

## API contract

`@repo/shared` Zod schemas are the single source of truth. `apps/api` wraps them
with `nestjs-zod` for validation + Swagger and emits `openapi.json`; `apps/web`
runs [orval](https://orval.dev) to generate a typed client + TanStack Query
hooks (`apps/web/api/`). Regenerate both with `pnpm codegen`.

The web client reads the API base URL from `VITE_API_URL` (default
`http://localhost:3001`).
