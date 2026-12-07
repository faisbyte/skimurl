import { beforeEach, describe, expect, it } from "vitest";

import { type Db } from "~/server/db";
import { createTestDb } from "~/test/db";
import { createUser } from "~/test/fixtures";
import { claimLinks, createLink, LinkError } from "./links";
import { links } from "~/server/db/schema";
import { eq } from "drizzle-orm";

let db: Db;
let userId: string;

beforeEach(async () => {
  db = await createTestDb();
  userId = (await createUser(db)).id;
});

function sequence(...slugs: string[]) {
  return () => slugs.shift() ?? "exhausted";
}

describe("createLink", () => {
  it("stores the normalised URL under a generated slug", async () => {
    const link = await createLink(
      db,
      userId,
      { url: "example.com/a" },
      () => "abc1234",
    );
    expect(link).toMatchObject({
      slug: "abc1234",
      url: "https://example.com/a",
    });
  });

  it("retries when the generated slug is already taken", async () => {
    await createLink(db, userId, { url: "https://a.com" }, () => "taken01");
    const link = await createLink(
      db,
      userId,
      { url: "https://b.com" },
      sequence("taken01", "fresh01"),
    );
    expect(link.slug).toBe("fresh01");
  });

  it("gives up after repeated collisions", async () => {
    await createLink(db, userId, { url: "https://a.com" }, () => "taken01");
    await expect(
      createLink(db, userId, { url: "https://b.com" }, () => "taken01"),
    ).rejects.toThrow(LinkError);
  });

  it("uses a custom alias when one is given", async () => {
    const link = await createLink(db, userId, {
      url: "https://example.com",
      alias: "launch-day",
    });
    expect(link.slug).toBe("launch-day");
  });

  it("rejects an alias that is already in use", async () => {
    await createLink(db, userId, { url: "https://a.com", alias: "promo" });
    await expect(
      createLink(db, userId, { url: "https://b.com", alias: "promo" }),
    ).rejects.toMatchObject({ code: "ALIAS_TAKEN" });
  });

  it("rejects an invalid alias with the reason", async () => {
    await expect(
      createLink(db, userId, { url: "https://a.com", alias: "dashboard" }),
    ).rejects.toMatchObject({
      code: "INVALID_ALIAS",
      message: "That alias is reserved.",
    });
  });

  it("rejects an invalid URL", async () => {
    await expect(
      createLink(db, userId, { url: "javascript:alert(1)" }),
    ).rejects.toMatchObject({ code: "INVALID_URL" });
  });
});

describe("createLink for guests", () => {
  it("creates an unowned link with a claim token", async () => {
    const link = await createLink(db, null, { url: "example.com/guest" });
    expect(link.userId).toBeNull();
    expect(link.slug).toHaveLength(7);
    expect(link.claimToken).toMatch(/^[A-Za-z0-9_-]{32,}$/);
  });

  it("gives every guest link a different claim token", async () => {
    const a = await createLink(db, null, { url: "https://a.com" });
    const b = await createLink(db, null, { url: "https://b.com" });
    expect(a.claimToken).not.toBe(b.claimToken);
  });

  it("does not give owned links a claim token", async () => {
    const link = await createLink(db, userId, { url: "https://a.com" });
    expect(link.claimToken).toBeNull();
  });

  it("keeps custom aliases for signed-in users", async () => {
    await expect(
      createLink(db, null, { url: "https://a.com", alias: "promo" }),
    ).rejects.toMatchObject({
      code: "INVALID_ALIAS",
      message: "Sign in to choose a custom alias.",
    });
  });
});

describe("claimLinks", () => {
  it("moves guest links into the user's account", async () => {
    const guest = await createLink(db, null, { url: "https://a.com" });
    await expect(claimLinks(db, userId, [guest.claimToken!])).resolves.toBe(1);

    const stored = await db.query.links.findFirst({
      where: eq(links.id, guest.id),
    });
    expect(stored).toMatchObject({ userId, claimToken: null });
  });

  it("cannot claim the same link twice", async () => {
    const other = await createUser(db, "bob");
    const guest = await createLink(db, null, { url: "https://a.com" });
    await claimLinks(db, userId, [guest.claimToken!]);
    await expect(claimLinks(db, other.id, [guest.claimToken!])).resolves.toBe(
      0,
    );
  });

  it("ignores unknown tokens and empty lists", async () => {
    await expect(claimLinks(db, userId, ["not-a-real-token"])).resolves.toBe(0);
    await expect(claimLinks(db, userId, [])).resolves.toBe(0);
  });
});
