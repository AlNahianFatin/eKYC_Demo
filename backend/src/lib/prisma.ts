import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../../generated/prisma/client";
import config from "../config/index";

const { turso_auth_token } = config;

// Production: TURSO_DATABASE_URL (libsql://...). Local dev: falls back to DATABASE_URL (file:...).
const databaseUrl = config.turso_database_url ?? config.local_database_url;

if (!databaseUrl) {
  throw new Error(
    "No database URL. Set TURSO_DATABASE_URL (libsql://...) or, for local dev, DATABASE_URL (file:./dev.db) in .env",
  );
}

if (databaseUrl.startsWith("libsql://") && !turso_auth_token) {
  throw new Error(
    "TURSO_AUTH_TOKEN is not set. Create one with: turso db tokens create <db-name>",
  );
}

// libSQL driver adapter: talks to Turso (libsql://, https://) or a local file (file:).
const adapter = new PrismaLibSql({
  url: databaseUrl,
  authToken: turso_auth_token,
});

const prisma = new PrismaClient({ adapter });

export { prisma };
