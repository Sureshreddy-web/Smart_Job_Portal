# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Banking System (SecureBank)

A full-stack banking app with auth, accounts, deposits/withdrawals/transfers, and transaction history.

- **Frontend**: `artifacts/bank` (React + Vite + Tailwind v4 + wouter), preview at `/`.
- **Backend**: `artifacts/api-server` (Express). Routes under `/api/auth/*` and `/api/accounts/*`. JWT auth via `Authorization: Bearer <token>`; uses `SESSION_SECRET` env var.
- **DB schema**: `lib/db/src/schema/index.ts` — `users`, `accounts`, `transactions`.
- **Original Spring Boot deliverable** preserved in `banking-system/` folder (Java + MySQL + plain React).

## Smart Job Portal

A frontend-only React app served at `/jobs/`.

- **Frontend**: `artifacts/jobs` (React JSX — no TypeScript — + Bootstrap 5 + React Router + Axios).
- **Auth & data**: `localStorage` only, no backend.
- **Jobs API**: public Remotive API (`https://remotive.com/api/remote-jobs`).
- **Docs**: see `artifacts/jobs/README.md` for folder structure and standalone setup steps.
