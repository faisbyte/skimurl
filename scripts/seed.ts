/**
 * Fills the local database with a demo account so the dashboard has something to show.
 *
 *   pnpm db:seed        -> username "demo", password "password123"
 */
import { createClient } from "@libsql/client";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/libsql";

import { registerUser } from "../src/server/auth/accounts";
import * as schema from "../src/server/db/schema";
import { createLink } from "../src/server/links";

const url = process.env.DATABASE_URL ?? "file:./db.sqlite";
if (!url.startsWith("file:")) {
  console.error("Refusing to seed a non-local database:", url);
  process.exit(1);
}

const db = drizzle(createClient({ url }), { schema });
const DAY = 24 * 60 * 60 * 1000;

const LINKS = [
  {
    alias: "launch",
    url: "https://example.com/blog/2026/12/introducing-skimurl-short-links-with-real-analytics",
    weight: 1,
  },
  {
    alias: "talk",
    url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s",
    weight: 0.45,
  },
  {
    alias: "resume",
    url: "https://drive.google.com/file/d/1a2b3c4d5e6f7g8h9i0j/view?usp=sharing",
    weight: 0.2,
  },
  {
    alias: undefined,
    url: "https://github.com/faisbyte/skimurl/pulls?q=is%3Apr+is%3Aclosed",
    weight: 0.1,
  },
];

const pick = <T>(items: [T, number][]): T => {
  const total = items.reduce((s, [, w]) => s + w, 0);
  let r = Math.random() * total;
  for (const [item, w] of items) if ((r -= w) <= 0) return item;
  return items[0]![0];
};

async function main() {
  const existing = await db.query.users.findFirst({
    where: eq(schema.users.username, "demo"),
  });
  if (existing)
    await db.delete(schema.users).where(eq(schema.users.id, existing.id));

  const user = await registerUser(db, {
    username: "demo",
    password: "password123",
  });

  for (const def of LINKS) {
    const link = await createLink(db, user.id, {
      url: def.url,
      alias: def.alias,
    });
    const rows: (typeof schema.clicks.$inferInsert)[] = [];
    for (let d = 89; d >= 0; d--) {
      const growth = 0.4 + (89 - d) / 90;
      const weekend = [0, 6].includes(
        new Date(Date.now() - d * DAY).getUTCDay(),
      )
        ? 0.6
        : 1;
      const n = Math.round(
        Math.random() * 18 * growth * weekend * def.weight +
          (d < 6 ? 14 * def.weight : 0),
      );
      for (let i = 0; i < n; i++) {
        rows.push({
          linkId: link.id,
          createdAt: new Date(Date.now() - d * DAY - Math.random() * DAY * 0.9),
          referrer: pick<string | null>([
            [null, 5],
            ["x.com", 4],
            ["linkedin.com", 3],
            ["news.ycombinator.com", 2],
            ["reddit.com", 1.5],
            ["google.com", 1],
          ]),
          country: pick<string | null>([
            ["US", 6],
            ["PK", 4],
            ["GB", 3],
            ["DE", 2],
            ["IN", 2],
            ["CA", 1],
            [null, 0.5],
          ]),
          device: pick([
            ["desktop", 6],
            ["mobile", 5],
            ["tablet", 0.6],
          ]),
          browser: pick([
            ["Chrome", 6],
            ["Safari", 4],
            ["Firefox", 1.2],
            ["Edge", 1],
            ["Samsung Internet", 0.4],
          ]),
        });
      }
    }
    for (let i = 0; i < rows.length; i += 200) {
      await db.insert(schema.clicks).values(rows.slice(i, i + 200));
    }
    console.log(`${link.slug.padEnd(8)} ${rows.length} clicks`);
  }
  console.log('\nSeeded. Sign in as "demo" with password "password123".');
}

void main();
