# PlanIT

PlanIT is a private personal life-management and productivity planner. This repository contains the initial Next.js, UI toolkit, database, and authentication foundation. Planner screens and features are intentionally not included.

## Requirements

- Node.js 20.9 or newer
- npm
- A Neon PostgreSQL URL for database operations

## Local setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Set `DATABASE_URL` to a Neon PostgreSQL connection string. Set `BETTER_AUTH_SECRET` to a unique secret (for example, generate one with `openssl rand -base64 32`) and keep `BETTER_AUTH_URL` set to the local origin.
4. Start the development server with `npm run dev`.

The app shell can start without connecting to a database. The Better Auth route and Drizzle database operations require `DATABASE_URL`. No database connection is made during this setup.

## Commands

- `npm run dev` — start the development server
- `npm run build` — build for production
- `npm run lint` — run ESLint
- `npm run typecheck` — check TypeScript
- `npm run db:generate` — generate migrations from the Drizzle schema
- `npm run db:migrate` — apply generated migrations to the configured database

## Authentication and database

Better Auth is configured for email and password sign-in, with public sign-up disabled. Its API handler is mounted at `/api/auth/[...all]`. The Drizzle schema contains Better Auth’s user, session, account, and verification tables. Configure `DATABASE_URL`, `BETTER_AUTH_SECRET`, and `BETTER_AUTH_URL` before using authentication.

No credentials are included in this repository. `.env` and `.env.local` are ignored by Git; `.env.example` is tracked.

## Vercel deployment

Vercel detects this Next.js project automatically; no custom `vercel.json` is needed. Import the Git repository in Vercel and keep the framework preset as Next.js.

Add these environment variables in the Vercel project settings for each environment you use:

- `DATABASE_URL` — the Neon PostgreSQL connection string.
- `BETTER_AUTH_SECRET` — a unique production secret; do not reuse a local or preview secret.
- `BETTER_AUTH_URL` — the full public origin of that deployment, such as `https://your-production-domain.example`.

For previews, configure the preview deployment origin separately if you intend to use authentication there. After setting variables, redeploy so the build and runtime receive them. This repository does not include credentials or a Vercel project link.
