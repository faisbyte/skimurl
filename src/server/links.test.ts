import { beforeEach, describe, expect, it } from "vitest";

import { type Db } from "~/server/db";
import { createTestDb } from "~/test/db";
import { createUser } from "~/test/fixtures";
import { createLink, LinkError } from "./links";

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
