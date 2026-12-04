import { TRPCError } from "@trpc/server";
import { beforeEach, describe, expect, it } from "vitest";

import { type Db } from "~/server/db";
import { callerFor } from "~/test/caller";
import { createTestDb } from "~/test/db";

let db: Db;

beforeEach(async () => {
  db = await createTestDb();
});

describe("auth.register", () => {
  it("creates an account", async () => {
    const result = await callerFor(db).auth.register({
      username: "Faisal",
      password: "password123",
    });
    expect(result).toEqual({ id: expect.any(String), username: "faisal" });
  });

  it("returns CONFLICT when the username is taken", async () => {
    const caller = callerFor(db);
    await caller.auth.register({ username: "faisal", password: "password123" });

    const error = await caller.auth
      .register({ username: "faisal", password: "password123" })
      .catch((e: unknown) => e);

    expect(error).toBeInstanceOf(TRPCError);
    expect(error).toMatchObject({
      code: "CONFLICT",
      message: "That username is already taken.",
    });
  });

  it("returns BAD_REQUEST for a short password", async () => {
    await expect(
      callerFor(db).auth.register({ username: "faisal", password: "short" }),
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });
});
