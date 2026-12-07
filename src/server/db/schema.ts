import { relations, sql } from "drizzle-orm";
import { index, sqliteTableCreator } from "drizzle-orm/sqlite-core";

/**
 * Every table is prefixed so the database can be shared with other projects.
 *
 * @see https://orm.drizzle.team/docs/goodies#multi-project-schema
 */
export const createTable = sqliteTableCreator((name) => `skimurl_${name}`);

export const users = createTable("user", (d) => ({
  id: d
    .text({ length: 255 })
    .notNull()
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  username: d.text({ length: 32 }).notNull().unique(),
  passwordHash: d.text().notNull(),
  createdAt: d
    .integer({ mode: "timestamp" })
    .default(sql`(unixepoch())`)
    .notNull(),
}));

export const usersRelations = relations(users, ({ many }) => ({
  links: many(links),
}));

export const links = createTable(
  "link",
  (d) => ({
    id: d.integer({ mode: "number" }).primaryKey({ autoIncrement: true }),
    slug: d.text({ length: 32 }).notNull().unique(),
    url: d.text({ length: 2048 }).notNull(),
    // Null for links made by guests until someone claims them.
    userId: d
      .text({ length: 255 })
      .references(() => users.id, { onDelete: "cascade" }),
    // Secret the guest's browser keeps so they can claim the link after signing up.
    claimToken: d.text({ length: 64 }).unique(),
    createdAt: d
      .integer({ mode: "timestamp" })
      .default(sql`(unixepoch())`)
      .notNull(),
  }),
  (t) => [index("link_user_idx").on(t.userId)],
);

export const linksRelations = relations(links, ({ one, many }) => ({
  user: one(users, { fields: [links.userId], references: [users.id] }),
  clicks: many(clicks),
}));

export const clicks = createTable(
  "click",
  (d) => ({
    id: d.integer({ mode: "number" }).primaryKey({ autoIncrement: true }),
    linkId: d
      .integer({ mode: "number" })
      .notNull()
      .references(() => links.id, { onDelete: "cascade" }),
    createdAt: d
      .integer({ mode: "timestamp_ms" })
      .$defaultFn(() => new Date())
      .notNull(),
    referrer: d.text({ length: 255 }),
    country: d.text({ length: 2 }),
    device: d.text({ length: 16 }),
    browser: d.text({ length: 32 }),
  }),
  (t) => [index("click_link_created_idx").on(t.linkId, t.createdAt)],
);

export const clicksRelations = relations(clicks, ({ one }) => ({
  link: one(links, { fields: [clicks.linkId], references: [links.id] }),
}));
