import "dotenv/config";
import { defineConfig } from "prisma/config";
import config from "./src/config"

export default defineConfig({
  schema: "prisma/",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: config.local_database_url ?? "file:./prisma/ekycdemo.db",
  },
});
