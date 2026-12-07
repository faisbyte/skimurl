import { beforeEach, describe, expect, it } from "vitest";

import { type Db } from "~/server/db";
import { callerFor } from "~/test/caller";
import { createTestDb } from "~/test/db";
import { createUser } from "~/test/fixtures";

let db: Db;
let alice: { id: string; username: string };
let bob: { id: string; username: string };

beforeEach(async () => {
  db = await createTestDb();
  alice = await createUser(db, "alice");
  bob = await createUser(db, "bob");
});

describe("link.create", () => {
  it("requires a signed-in user", async () => {
    await expect(
      callerFor(db).link.create({ url: "https://example.com" }),
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("returns the new link", async () => {
    const link = await callerFor(db, alice).link.create({
      url: "https://example.com/very/long/path",
    });
    expect(link).toMatchObject({
      id: expect.any(Number),
      slug: expect.stringMatching(/^[A-Za-z0-9]{7}$/),
      url: "https://example.com/very/long/path",
      createdAt: expect.any(Date),
    });
  });

  it("maps an invalid URL to BAD_REQUEST with a readable message", async () => {
    await expect(
      callerFor(db, alice).link.create({ url: "not a url" }),
    ).rejects.toMatchObject({
      code: "BAD_REQUEST",
      message: "Enter a web address like example.com/page",
    });
  });

  it("maps a taken alias to CONFLICT", async () => {
    await callerFor(db, alice).link.create({
      url: "https://a.com",
      alias: "promo",
    });
    await expect(
      callerFor(db, bob).link.create({ url: "https://b.com", alias: "promo" }),
    ).rejects.toMatchObject({ code: "CONFLICT" });
  });

  it("treats an empty alias as no alias", async () => {
    const link = await callerFor(db, alice).link.create({
      url: "https://a.com",
      alias: "   ",
    });
    expect(link.slug).toHaveLength(7);
  });
});

describe("link.list", () => {
  it("returns only the caller's links, newest first, with click counts", async () => {
    const caller = callerFor(db, alice);
    await caller.link.create({ url: "https://first.com", alias: "first" });
    await caller.link.create({ url: "https://second.com", alias: "second" });
    await callerFor(db, bob).link.create({ url: "https://bob.com" });

    const links = await caller.link.list();

    expect(links.map((l) => l.slug)).toEqual(["second", "first"]);
    expect(links[0]).toMatchObject({ url: "https://second.com/", clicks: 0 });
  });
});

describe("link.delete", () => {
  it("removes the caller's link", async () => {
    const caller = callerFor(db, alice);
    const link = await caller.link.create({ url: "https://a.com" });
    await caller.link.delete({ id: link.id });
    await expect(caller.link.list()).resolves.toEqual([]);
  });

  it("will not delete someone else's link", async () => {
    const link = await callerFor(db, alice).link.create({
      url: "https://a.com",
    });
    await expect(
      callerFor(db, bob).link.delete({ id: link.id }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(callerFor(db, alice).link.list()).resolves.toHaveLength(1);
  });
});

describe("link.stats", () => {
  it("returns stats for the caller's own link", async () => {
    const link = await callerFor(db, alice).link.create({
      url: "https://a.com",
    });
    const stats = await callerFor(db, alice).link.stats({
      id: link.id,
      days: 7,
    });
    expect(stats.daily).toHaveLength(7);
    expect(stats.link.slug).toBe(link.slug);
  });

  it("returns NOT_FOUND for someone else's link", async () => {
    const link = await callerFor(db, alice).link.create({
      url: "https://a.com",
    });
    await expect(
      callerFor(db, bob).link.stats({ id: link.id, days: 7 }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("only accepts 7, 30 or 90 day windows", async () => {
    await expect(
      callerFor(db, alice).link.stats({ id: 1, days: 5 as 7 }),
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });
});

describe("link.overview", () => {
  it("requires a signed-in user", async () => {
    await expect(
      callerFor(db).link.overview({ days: 30 }),
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("summarises the caller's links", async () => {
    await callerFor(db, alice).link.create({ url: "https://a.com" });
    const overview = await callerFor(db, alice).link.overview({ days: 30 });
    expect(overview).toMatchObject({ totalLinks: 1, totalClicks: 0 });
    expect(overview.daily).toHaveLength(30);
  });
});

describe("link.createGuest", () => {
  it("works without signing in and returns a claim token", async () => {
    const link = await callerFor(db).link.createGuest({ url: "example.com/a" });
    expect(link).toEqual({
      slug: expect.stringMatching(/^[A-Za-z0-9]{7}$/),
      url: "https://example.com/a",
      claimToken: expect.any(String),
    });
  });

  it("does not accept a custom alias", async () => {
    await expect(
      callerFor(db).link.createGuest({
        url: "https://a.com",
        alias: "promo",
      } as { url: string }),
    ).resolves.toMatchObject({ slug: expect.not.stringMatching("promo") });
  });

  it("maps an invalid URL to BAD_REQUEST", async () => {
    await expect(
      callerFor(db).link.createGuest({ url: "not a url" }),
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });
});

describe("link.claim", () => {
  it("requires a signed-in user", async () => {
    await expect(
      callerFor(db).link.claim({ tokens: ["x"] }),
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("adds guest links to the caller's list", async () => {
    const guest = await callerFor(db).link.createGuest({
      url: "https://g.com",
    });
    const result = await callerFor(db, alice).link.claim({
      tokens: [guest.claimToken],
    });
    expect(result).toEqual({ claimed: 1 });
    const links = await callerFor(db, alice).link.list();
    expect(links.map((l) => l.slug)).toEqual([guest.slug]);
  });

  it("limits how many tokens one call can claim", async () => {
    await expect(
      callerFor(db, alice).link.claim({
        tokens: Array.from({ length: 101 }, (_, i) => `t${i}`),
      }),
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });
});
