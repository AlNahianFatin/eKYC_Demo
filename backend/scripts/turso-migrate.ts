/**
 * Applies Prisma migration files (each migration.sql under prisma/migrations) to Turso.
 *
 * Why: the Prisma CLI can't run migrations against a remote libsql:// database.
 * Workflow: `npm run db:migrate:dev -- --name <change>` (local SQLite file, creates the
 * SQL) -> `npm run db:migrate:turso` (applies not-yet-applied SQL to Turso).
 *
 * Applied migrations are recorded in the `_turso_migrations` table.
 */
import "dotenv/config";
import { createClient } from "@libsql/client";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const url = process.env.DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!url) {
    console.error("DATABASE_URL is not set.");
    process.exit(1);
}
if (url.startsWith("libsql://") && !authToken) {
    console.error("TURSO_AUTH_TOKEN is not set.");
    process.exit(1);
}

const migrationsDir = path.join(process.cwd(), "prisma", "migrations");
const client = createClient({ url, authToken });

async function main() {
    await client.execute(
        `CREATE TABLE IF NOT EXISTS _turso_migrations (
            name TEXT PRIMARY KEY,
            applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        )`,
    );

    const applied = new Set(
        (await client.execute("SELECT name FROM _turso_migrations")).rows.map((r) =>
            String(r.name),
        ),
    );

    let entries: string[] = [];
    try {
        entries = (await readdir(migrationsDir, { withFileTypes: true }))
            .filter((e) => e.isDirectory())
            .map((e) => e.name)
            .sort();
    } catch {
        console.log("No prisma/migrations folder yet. Run `npm run db:migrate:dev` first.");
        return;
    }

    const pending = entries.filter((name) => !applied.has(name));
    if (pending.length === 0) {
        console.log("Turso is up to date. Nothing to apply.");
        return;
    }

    for (const name of pending) {
        const sql = await readFile(path.join(migrationsDir, name, "migration.sql"), "utf8");
        console.log(`Applying ${name} ...`);
        try {
            await client.executeMultiple(sql);
            await client.execute({
                sql: "INSERT INTO _turso_migrations (name) VALUES (?)",
                args: [name],
            });
        } catch (err) {
            console.error(`Failed while applying ${name}. Fix it, then re-run.`, err);
            process.exit(1);
        }
    }
    console.log(`Applied ${pending.length} migration(s) to Turso.`);
}

main().finally(() => client.close());
