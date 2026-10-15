/**
 * Applies Prisma migration SQL files to Turso.
 *
 * Workflow:
 * 1. npm run db:migrate:dev -- --name <change>
 * 2. npm run db:migrate:turso
 *
 * Applied migrations are recorded in _turso_migrations.
 */

import "dotenv/config";
import { createClient } from "@libsql/client";
import { readdir, readFile } from "fs/promises";
import { join } from "path";
import config from "../src/config";

const url = config.turso_database_url;
const authToken = config.turso_auth_token;

if (!url) {
  console.error("TURSO_DATABASE_URL is not set.");
  process.exit(1);
}

if (url.startsWith("libsql://") && !authToken) {
  console.error("TURSO_AUTH_TOKEN is not set.");
  process.exit(1);
}

const migrationsDir = join(process.cwd(), "prisma", "migrations");

const client = createClient({ url, authToken });

async function main(): Promise<void> {
  try {
    await client.execute(`
      CREATE TABLE IF NOT EXISTS _turso_migrations (
        name TEXT PRIMARY KEY,
        applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);

    const result = await client.execute("SELECT name FROM _turso_migrations");

    const applied = new Set(result.rows.map((row) => String(row.name)));

    let entries: string[];

    try {
      entries = (
        await readdir(migrationsDir, {
          withFileTypes: true,
        })
      )
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .sort();
    } catch (error) {
      console.error(
        "Cannot read prisma/migrations. Run db:migrate:dev first.",
        error,
      );
      process.exitCode = 1;
      return;
    }

    const pending = entries.filter((name) => !applied.has(name));

    if (pending.length === 0) {
      console.log("Turso is up to date. Nothing to apply.");
      return;
    }

    for (const name of pending) {
      const migrationPath = join(migrationsDir, name, "migration.sql");

      const sql = await readFile(migrationPath, "utf8");

      console.log(`Applying ${name} ...`);

      await client.executeMultiple(sql);

      await client.execute({
        sql: "INSERT INTO _turso_migrations (name) VALUES (?)",
        args: [name],
      });

      console.log(`Applied ${name}`);
    }

    console.log(`Applied ${pending.length} migration(s) to Turso.`);
  } finally {
    client.close();
  }
}

main().catch((error: unknown) => {
  console.error("Migration runner failed:", error);
  process.exitCode = 1;
});
