import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

let db: ReturnType<typeof drizzle<typeof schema>>;

// Load .env variables if not already loaded (for scripts like seed.ts)
if (typeof window === "undefined" && !process.env.DATABASE_HOST) {
  try {
    const dotenv = require("dotenv");
    dotenv.config();
  } catch (e) {
    // dotenv not available or already loaded, continue
  }
}

// Initialize with PostgreSQL
if (typeof window === "undefined") {
  const connectionString = `postgresql://${process.env.DATABASE_USER}:${process.env.DATABASE_PASSWORD}@${process.env.DATABASE_HOST}:${process.env.DATABASE_PORT}/${process.env.DATABASE_NAME}`;

  const client = postgres(connectionString, {
    prepare: false, // Disable prepared statements for compatibility
  });

  db = drizzle(client, { schema });
}

export { db };
