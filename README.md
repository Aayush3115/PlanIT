# PlanIT

<p align="center">
  <img src="public/images/planit-logo.png" alt="PlanIT — Plan, Track, Grow" width="260" />
</p>

PlanIT is a personal planner for daily priorities, habits, goals, journaling, calendar events, monthly resets, and a year vision. It is built with Next.js 16, React, TypeScript, Better Auth, Drizzle ORM, and Neon Postgres.

## Screenshots and visual assets

### Today dashboard

![PlanIT Today dashboard with daily priorities and habit check-ins](docs/screenshots/today.png)

### Profile

![PlanIT profile and planner progress](docs/screenshots/profile.png)

### Year overview

![PlanIT yearly plan overview](docs/screenshots/year.png)

## Features

- Email and password accounts with email verification
- Daily priorities with per-day completion, habit check-ins, points, streaks, and planner preferences
- Persistent goals and milestones
- A month, week, and year calendar with events and to-dos
- Daily journal entries, quick notes, monthly resets, vision board items, and profile details
- Four browser-persisted color themes: Meadow, Ocean, Lavender, and Sunset

Planner data is private to the signed-in account. Server actions check the session and scope database reads and writes to the current user.

## Requirements

- Node.js 20.9 or newer
- npm
- A Neon PostgreSQL database
- A Resend account and API key for verification email delivery

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in the required values.

3. Generate a unique Better Auth secret if you do not already have one:

   ```bash
   openssl rand -base64 32
   ```

4. Apply the database migrations:

   ```bash
   npm run db:migrate
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000). New accounts require email verification, so configure Resend before signing up.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Neon Postgres connection string |
| `BETTER_AUTH_SECRET` | Yes | Better Auth session secret |
| `BETTER_AUTH_URL` | Yes | Local or deployed app origin |
| `RESEND_API_KEY` | Yes for sign-up and password reset | Sends verification and reset codes |
| `EMAIL_FROM` | Recommended | Verified sender address for Resend |

Keep real credentials in `.env.local`. Do not commit `.env` or `.env.local`.

## Database changes

The Drizzle schema is in `src/lib/db/schema.ts`; migration files are in `drizzle/`.

- Generate a migration after changing the schema: `npm run db:generate`
- Apply pending migrations: `npm run db:migrate`

Do not edit an already-applied migration. Add a new migration for follow-up schema changes.

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Check TypeScript |
| `npm run build -- --webpack` | Build for production with the Webpack builder |
| `npm run start` | Start the production server after a build |
| `npm run db:generate` | Generate Drizzle migrations |
| `npm run db:migrate` | Apply Drizzle migrations |

## Deployment

Vercel can detect and deploy this Next.js project without a custom `vercel.json`. Configure the production environment variables in the Vercel project settings and set `BETTER_AUTH_URL` to the public origin, then redeploy.

## Project structure

```text
src/
  app/(planner)/       Planner pages and authenticated server actions
  app/api/             Better Auth route handler
  components/          Shared account and theme controls
  lib/db/              Drizzle database client and schema
  lib/planner/         Planner data access
  lib/today/           Today dashboard data and shared types
drizzle/               Database migrations
public/images/         Brand and scenic page artwork
```
