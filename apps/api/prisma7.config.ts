import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // The CLI (migrations) needs Neon's direct connection; the pooler doesn't
    // support what migrations do. The running API uses DATABASE_URL instead.
    url: process.env["DIRECT_URL"],
  },
});
