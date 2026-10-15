# eKYC Demo Backend

Express 5 + TypeScript + Prisma 7. Local development uses a SQLite file; production uses **Turso (libSQL)**.

## Setup
1. `npm install` (also runs `prisma generate`; the client is generated into `./generated/prisma`)
2. `cp .env.example .env` (the defaults work for local dev)
3. Create the tables: `npm run db:migrate:dev -- --name init`
4. `npm run dev` (server on `PORT`, default 5000)
5. Check the database: `GET /health/db` -> `{"success":true,"database":"connected"}`

## How the database config works
| Variable | Used by | Value |
|---|---|---|
| `DATABASE_URL` | Prisma CLI + the app in local dev | local file, e.g. `file:./dev.db` |
| `TURSO_DATABASE_URL` | the app in production + `db:migrate:turso` | `libsql://...` |
| `TURSO_AUTH_TOKEN` | the two above, for `libsql://` | `turso db tokens create <db>` |

The app connects to `TURSO_DATABASE_URL` if it is set, otherwise to `DATABASE_URL`.

## Schema files (multi-file)
All `*.prisma` files inside the `prisma/` folder are merged into ONE schema:
`prisma/schema.prisma` (generator + datasource) and `prisma/nidRecord.prisma` (a model), plus any file you add.
`prisma.config.ts` sets `schema: "prisma"` (the folder). **Do not point it at a single file**, or every other
`.prisma` file is silently ignored (no models -> "already in sync" -> no migration).

## Changing the database schema
1. Edit any `.prisma` file in `prisma/`
2. `npm run db:migrate:dev -- --name describe_change`   writes `prisma/migrations/<time>_describe_change/migration.sql`
   and applies it to the local file (it must say it created a migration, not "Already in sync")
3. `npm run db:migrate:turso`                            applies pending migrations to Turso
4. Commit `prisma/migrations`

Do not mix `db:push` with migrations: `db:push` changes the local file only, creates no migration files and never touches Turso.

## Scripts
`dev` · `build` · `start` · `typecheck` · `db:generate` · `db:migrate:dev` · `db:migrate:turso` · `db:studio`
