# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Use `bun` as the package manager.

```bash
bun dev           # dev server on port 3000
bun build         # production build
bun test          # run all tests (vitest)
bun lint          # eslint
bun check         # prettier --write + eslint --fix
bun type-check    # tsc --noEmit

# Run a single test file
bun vitest run src/path/to/file.test.ts

# Database
bun db:generate   # generate drizzle migrations
bun db:migrate    # run migrations
bun db:push       # push schema directly (no migration file)
bun db:studio     # open drizzle studio
```

Requires `DATABASE_URL` in `.env.local` or `.env`. Project name: `bevy-claude` (used as the Postgres DB name in docker-compose).

## Architecture

**Framework:** TanStack Start (SSR React) with file-based routing via TanStack Router. The route tree is auto-generated to `src/routeTree.gen.ts` — never edit this file manually.

**Route layout groups** (`src/routes/`):

- `_app/` — authenticated app routes (layout wraps with auth guard)
- `_auth/` — login/register pages (unauthenticated only)
- `admin/` — admin section
- `index.tsx` — public landing page
- `api/auth/$.ts` — Better Auth catch-all API handler

**State & data:**

- `@tanstack/react-query` — server state; `QueryClient` is injected via router context (see `src/router.tsx` + `src/integrations/tanstack-query/root-provider.tsx`)
- `@tanstack/react-db` — local reactive collections defined in `src/db-collections/`
- `@tanstack/store` — client-side stores (e.g. `src/lib/demo-store.ts`)

**Database:** Drizzle ORM with PostgreSQL (`node-postgres`). Schema in `src/db/schema.ts`, client in `src/db/index.ts`.

**Auth:** Better Auth (`src/lib/auth.ts` server, `src/lib/auth-client.ts` client) with `tanstackStartCookies` plugin.

**Styling:** Tailwind CSS v4 with CSS variables for theming (light/dark/auto). Tokens defined in `src/styles.css`. Theme is initialized before hydration via an inline script in `__root.tsx` to avoid flash.

**UI components:** `src/components/ui/` — shadcn-style components built with Radix UI + CVA (`class-variance-authority`).

**Path alias:** `@/*` maps to `./src/*` (configured in `package.json` `imports` field and `tsconfig`).

**React Compiler** (`babel-plugin-react-compiler`) is enabled — avoid manual `useMemo`/`useCallback` unless the compiler cannot infer it.

## Conventions

**Layout files:** The router is configured with `routeToken: 'layout'` in `vite.config.ts`, so layout route files are named `layout.tsx` instead of the default `route.tsx`. Use `layout.tsx` for all layout/wrapper routes.

**`src/data/` file naming conventions:**

- `*.functions.ts` — TanStack Start server functions (`createServerFn`)
- `*.server.ts` — server-only code (DB queries, etc.) never imported on the client
- `*.ts` — shared types, constants, and utilities
