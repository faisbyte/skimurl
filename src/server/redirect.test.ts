import { beforeEach, describe, expect, it } from "vitest";

import { type Db } from "~/server/db";
import { clicks } from "~/server/db/schema";
import { createTestDb } from "~/test/db";
import { createUser } from "~/test/fixtures";
import { createLink } from "./links";
import { followLink } from "./redirect";

let db: Db;

const browser = new Headers({
  "user-agent":
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
  referer: "https://news.ycombinator.com/item?id=1",
  "x-vercel-ip-country": "GB",
});

beforeEach(async () => {
  db = await createTestDb();
  const user = await createUser(db);
  await createLink(db, user.id, {
    url: "https://example.com/x",
    alias: "promo",
  });
});

describe("followLink", () => {
  it("returns the destination URL", async () => {
    await expect(followLink(db, "promo", browser)).resolves.toBe(
      "https://example.com/x",
    );
  });

  it("records the visit", async () => {
    await followLink(db, "promo", browser);
    const rows = await db.select().from(clicks);
    expect(rows).toEqual([
      expect.objectContaining({
        referrer: "news.ycombinator.com",
        country: "GB",
        device: "mobile",
        browser: "Safari",
        createdAt: expect.any(Date),
      }),
    ]);
  });

  it("does not record bots but still redirects them", async () => {
    const bot = new Headers({ "user-agent": "facebookexternalhit/1.1" });
    await expect(followLink(db, "promo", bot)).resolves.toBe(
      "https://example.com/x",
    );
    await expect(db.select().from(clicks)).resolves.toEqual([]);
  });

  it("returns null for an unknown slug", async () => {
    await expect(followLink(db, "nope", browser)).resolves.toBeNull();
  });

  it("matches slugs case-sensitively", async () => {
    await expect(followLink(db, "PROMO", browser)).resolves.toBeNull();
  });
});
