import { beforeEach, describe, expect, it } from "vitest";

import { type Db } from "~/server/db";
import { clicks } from "~/server/db/schema";
import { createTestDb } from "~/test/db";
import { createUser } from "~/test/fixtures";
import { getLinkStats, getOverview } from "./analytics";
import { createLink } from "./links";

const NOW = new Date("2026-12-04T15:00:00Z");
const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (n: number) => new Date(NOW.getTime() - n * DAY);

let db: Db;
let userId: string;
let otherUserId: string;
let linkId: number;

type Click = Partial<typeof clicks.$inferInsert> & { createdAt: Date };

async function addClicks(id: number, rows: Click[]) {
  await db.insert(clicks).values(rows.map((r) => ({ linkId: id, ...r })));
}

beforeEach(async () => {
  db = await createTestDb();
  userId = (await createUser(db, "alice")).id;
  otherUserId = (await createUser(db, "bob")).id;
  linkId = (
    await createLink(db, userId, { url: "https://a.com", alias: "aaa" })
  ).id;
});

describe("getLinkStats", () => {
  it("returns null for a link the user does not own", async () => {
    await expect(
      getLinkStats(db, otherUserId, linkId, { days: 7, now: NOW }),
    ).resolves.toBeNull();
  });

  it("includes the link itself", async () => {
    const stats = await getLinkStats(db, userId, linkId, { days: 7, now: NOW });
    expect(stats?.link).toMatchObject({ slug: "aaa", url: "https://a.com/" });
  });

  it("builds a zero-filled daily series ending today in UTC", async () => {
    await addClicks(linkId, [
      { createdAt: daysAgo(0) },
      { createdAt: daysAgo(0) },
      { createdAt: daysAgo(2) },
    ]);
    const stats = await getLinkStats(db, userId, linkId, { days: 3, now: NOW });
    expect(stats?.daily).toEqual([
      { date: "2026-12-02", clicks: 1 },
      { date: "2026-12-03", clicks: 0 },
      { date: "2026-12-04", clicks: 2 },
    ]);
  });

  it("counts clicks in the window, the window before it, and all time", async () => {
    await addClicks(linkId, [
      { createdAt: daysAgo(1) },
      { createdAt: daysAgo(8) },
      { createdAt: daysAgo(9) },
      { createdAt: daysAgo(40) },
    ]);
    const stats = await getLinkStats(db, userId, linkId, { days: 7, now: NOW });
    expect(stats).toMatchObject({ total: 4, inRange: 1, previousRange: 2 });
  });

  it("ranks referrers, calling missing ones Direct", async () => {
    await addClicks(linkId, [
      { createdAt: daysAgo(1), referrer: "twitter.com" },
      { createdAt: daysAgo(1), referrer: "twitter.com" },
      { createdAt: daysAgo(1), referrer: null },
      { createdAt: daysAgo(1), referrer: "reddit.com" },
      { createdAt: daysAgo(1), referrer: null },
      { createdAt: daysAgo(1), referrer: null },
    ]);
    const stats = await getLinkStats(db, userId, linkId, { days: 7, now: NOW });
    expect(stats?.referrers).toEqual([
      { name: "Direct", clicks: 3 },
      { name: "twitter.com", clicks: 2 },
      { name: "reddit.com", clicks: 1 },
    ]);
  });

  it("only breaks down clicks inside the window", async () => {
    await addClicks(linkId, [
      { createdAt: daysAgo(1), country: "PK" },
      { createdAt: daysAgo(20), country: "US" },
    ]);
    const stats = await getLinkStats(db, userId, linkId, { days: 7, now: NOW });
    expect(stats?.countries).toEqual([{ name: "PK", clicks: 1 }]);
  });

  it("labels unknown countries and groups devices and browsers", async () => {
    await addClicks(linkId, [
      {
        createdAt: daysAgo(1),
        country: null,
        device: "mobile",
        browser: "Safari",
      },
      {
        createdAt: daysAgo(1),
        country: "GB",
        device: "mobile",
        browser: "Chrome",
      },
      {
        createdAt: daysAgo(1),
        country: "GB",
        device: "desktop",
        browser: "Chrome",
      },
    ]);
    const stats = await getLinkStats(db, userId, linkId, { days: 7, now: NOW });
    expect(stats?.countries).toEqual([
      { name: "GB", clicks: 2 },
      { name: "Unknown", clicks: 1 },
    ]);
    expect(stats?.devices).toEqual([
      { name: "mobile", clicks: 2 },
      { name: "desktop", clicks: 1 },
    ]);
    expect(stats?.browsers).toEqual([
      { name: "Chrome", clicks: 2 },
      { name: "Safari", clicks: 1 },
    ]);
  });

  it("keeps at most five entries per breakdown", async () => {
    await addClicks(
      linkId,
      ["a", "b", "c", "d", "e", "f", "g"].map((r) => ({
        createdAt: daysAgo(1),
        referrer: `${r}.com`,
      })),
    );
    const stats = await getLinkStats(db, userId, linkId, { days: 7, now: NOW });
    expect(stats?.referrers).toHaveLength(5);
  });
});

describe("getOverview", () => {
  it("summarises only the user's own links", async () => {
    const second = await createLink(db, userId, { url: "https://b.com" });
    const others = await createLink(db, otherUserId, { url: "https://c.com" });
    await addClicks(linkId, [
      { createdAt: daysAgo(0) },
      { createdAt: daysAgo(10) },
    ]);
    await addClicks(second.id, [{ createdAt: daysAgo(1) }]);
    await addClicks(others.id, [{ createdAt: daysAgo(0) }]);

    const overview = await getOverview(db, userId, { days: 7, now: NOW });

    expect(overview).toMatchObject({
      totalLinks: 2,
      totalClicks: 3,
      inRange: 2,
      previousRange: 1,
    });
    expect(overview.daily).toHaveLength(7);
    expect(overview.daily.at(-1)).toEqual({ date: "2026-12-04", clicks: 1 });
  });

  it("works for a user with no links", async () => {
    const overview = await getOverview(db, otherUserId, { days: 7, now: NOW });
    expect(overview).toMatchObject({
      totalLinks: 0,
      totalClicks: 0,
      inRange: 0,
      previousRange: 0,
    });
  });
});
