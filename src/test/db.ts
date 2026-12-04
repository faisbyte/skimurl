import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";

import { type Db } from "~/server/db";
import * as schema from "~/server/db/schema";

/** A fresh, fully migrated in-memory database for a single test. */
export async function createTestDb(): Promise<Db> {
  const client = createClient({ url: ":memory:" });
  await client.execute("PRAGMA foreign_keys = ON");
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: "./drizzle" });
  return db;
}
