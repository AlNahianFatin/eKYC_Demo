import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../../generated/prisma/client";
import config from "../config/index";

const { turso_database_url, turso_auth_token } = config;

if (!turso_database_url) {
  throw new Error(
    "DATABASE_URL is not set. Add your Turso URL (libsql://...) to .env",
  );
}

if (turso_database_url.startsWith("libsql://") && !turso_auth_token) {
  throw new Error(
    "TURSO_AUTH_TOKEN is not set. Create one with: turso db tokens create <db-name>",
  );
}

// libSQL driver adapter: talks to Turso (libsql://, https://) or a local file (file:).
const adapter = new PrismaLibSql({
  url: turso_database_url,
  authToken: turso_auth_token,
});

const prisma = new PrismaClient({ adapter });

export { prisma };
