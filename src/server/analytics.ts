import { and, count, desc, eq, gte, lt, sql, type SQL } from "drizzle-orm";
import { type SQLiteColumn } from "drizzle-orm/sqlite-core";

import { type Db } from "~/server/db";
import { clicks, links } from "~/server/db/schema";

const DAY_MS = 24 * 60 * 60 * 1000;
const BREAKDOWN_LIMIT = 5;

export type RangeOptions = { days: number; now?: Date };
export type DailyPoint = { date: string; clicks: number };
export type Slice = { name: string; clicks: number };

/** The last `days` UTC calendar days including today, and the window before it. */
function windows({ days, now = new Date() }: RangeOptions) {
  const today = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );
  const start = new Date(today - (days - 1) * DAY_MS);
  const previousStart = new Date(start.getTime() - days * DAY_MS);
  const dates = Array.from({ length: days }, (_, i) =>
    new Date(start.getTime() + i * DAY_MS).toISOString().slice(0, 10),
  );
  return { start, previousStart, dates };
}

const dayOf = sql<string>`strftime('%Y-%m-%d', ${clicks.createdAt} / 1000, 'unixepoch')`;

async function countWhere(db: Db, where: SQL | undefined) {
  const [row] = await db
    .select({ value: count() })
    .from(clicks)
    .innerJoin(links, eq(links.id, clicks.linkId))
    .where(where);
  return row?.value ?? 0;
}

async function dailySeries(
  db: Db,
  scope: SQL | undefined,
  range: RangeOptions,
) {
  const { start, dates } = windows(range);
  const rows = await db
    .select({ date: dayOf, clicks: count() })
    .from(clicks)
    .innerJoin(links, eq(links.id, clicks.linkId))
    .where(and(scope, gte(clicks.createdAt, start)))
    .groupBy(dayOf);
  const byDate = new Map(rows.map((r) => [r.date, r.clicks]));
  return dates.map((date) => ({ date, clicks: byDate.get(date) ?? 0 }));
}

async function breakdown(
  db: Db,
  column: SQLiteColumn,
  fallback: string,
  where: SQL | undefined,
): Promise<Slice[]> {
  const name = sql<string>`coalesce(${column}, ${fallback})`;
  return db
    .select({ name, clicks: count() })
    .from(clicks)
    .where(where)
    .groupBy(name)
    .orderBy(desc(count()), name)
    .limit(BREAKDOWN_LIMIT);
}

async function rangeTotals(
  db: Db,
  scope: SQL | undefined,
  range: RangeOptions,
) {
  const { start, previousStart } = windows(range);
  const [total, inRange, previousRange] = await Promise.all([
    countWhere(db, scope),
    countWhere(db, and(scope, gte(clicks.createdAt, start))),
    countWhere(
      db,
      and(
        scope,
        gte(clicks.createdAt, previousStart),
        lt(clicks.createdAt, start),
      ),
    ),
  ]);
  return { total, inRange, previousRange };
}

export async function getLinkStats(
  db: Db,
  userId: string,
  linkId: number,
  range: RangeOptions,
) {
  const link = await db.query.links.findFirst({
    where: and(eq(links.id, linkId), eq(links.userId, userId)),
    columns: { id: true, slug: true, url: true, createdAt: true },
  });
  if (!link) return null;

  const scope = eq(clicks.linkId, link.id);
  const inWindow = and(scope, gte(clicks.createdAt, windows(range).start));

  const [totals, daily, referrers, countries, devices, browsers] =
    await Promise.all([
      rangeTotals(db, scope, range),
      dailySeries(db, scope, range),
      breakdown(db, clicks.referrer, "Direct", inWindow),
      breakdown(db, clicks.country, "Unknown", inWindow),
      breakdown(db, clicks.device, "Unknown", inWindow),
      breakdown(db, clicks.browser, "Other", inWindow),
    ]);

  return { link, ...totals, daily, referrers, countries, devices, browsers };
}

export async function getOverview(db: Db, userId: string, range: RangeOptions) {
  const scope = eq(links.userId, userId);
  const [[linkCount], totals, daily] = await Promise.all([
    db.select({ value: count() }).from(links).where(scope),
    rangeTotals(db, scope, range),
    dailySeries(db, scope, range),
  ]);

  return {
    totalLinks: linkCount?.value ?? 0,
    totalClicks: totals.total,
    inRange: totals.inRange,
    previousRange: totals.previousRange,
    daily,
  };
}
