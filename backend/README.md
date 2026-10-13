# eKYC Demo Backend

Express 5 + TypeScript + Prisma 7, using **Turso (libSQL)** as the database.

## Setup
1. `npm install` (this also runs `prisma generate`; the client goes to `src/generated/prisma`).
2. `cp .env.example .env` and fill in:
   - `DATABASE_URL`  -> `turso db show <db-name> --url`
   - `TURSO_AUTH_TOKEN` -> `turso db tokens create <db-name>`
3. `npm run dev`  (server on `PORT`, default 3000)
4. Check the connection: `GET /health/db` -> `{"success":true,"database":"connected"}`

For quick local work without Turso, set `DATABASE_URL=file:./prisma/dev.db`.

## Changing the database schema (Turso)
Prisma's CLI cannot run migrations against a remote `libsql://` database, so it uses a
local SQLite file, and the generated SQL is then applied to Turso:

1. Edit `prisma/schema.prisma`
2. `npm run db:migrate:dev -- --name describe_change`   (local file, creates `prisma/migrations/...`)
3. `npm run db:migrate:turso`                            (applies pending migrations to Turso)

Commit the `prisma/migrations` folder.

## Scripts
`dev` · `build` · `start` · `typecheck` · `db:generate` · `db:migrate:dev` · `db:migrate:turso` · `db:studio`
