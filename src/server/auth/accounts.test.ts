import { beforeEach, describe, expect, it } from "vitest";

import { type Db } from "~/server/db";
import { createTestDb } from "~/test/db";
import {
  AccountError,
  authenticate,
  credentialsSchema,
  registerUser,
} from "./accounts";

let db: Db;

beforeEach(async () => {
  db = await createTestDb();
});

describe("credentialsSchema", () => {
  it("lowercases and trims the username", () => {
    const parsed = credentialsSchema.parse({
      username: "  Faisal_01 ",
      password: "longenough",
    });
    expect(parsed.username).toBe("faisal_01");
  });

  it("requires a username of 3 to 24 safe characters", () => {
    expect(
      credentialsSchema.safeParse({ username: "ab", password: "longenough" })
        .success,
    ).toBe(false);
    expect(
      credentialsSchema.safeParse({
        username: "a".repeat(25),
        password: "longenough",
      }).success,
    ).toBe(false);
    expect(
      credentialsSchema.safeParse({
        username: "no spaces",
        password: "longenough",
      }).success,
    ).toBe(false);
  });

  it("requires a password of at least 8 characters", () => {
    expect(
      credentialsSchema.safeParse({ username: "faisal", password: "short" })
        .success,
    ).toBe(false);
  });
});

describe("registerUser", () => {
  it("creates a user and returns its public fields", async () => {
    const user = await registerUser(db, {
      username: "faisal",
      password: "password123",
    });
    expect(user).toEqual({ id: expect.any(String), username: "faisal" });
  });

  it("refuses a username that is already taken, ignoring case", async () => {
    await registerUser(db, { username: "faisal", password: "password123" });
    await expect(
      registerUser(db, { username: "FAISAL", password: "password456" }),
    ).rejects.toThrow(new AccountError("USERNAME_TAKEN"));
  });
});

describe("authenticate", () => {
  beforeEach(async () => {
    await registerUser(db, { username: "faisal", password: "password123" });
  });

  it("returns the user for correct credentials", async () => {
    await expect(
      authenticate(db, { username: "Faisal", password: "password123" }),
    ).resolves.toEqual({ id: expect.any(String), username: "faisal" });
  });

  it("returns null for a wrong password", async () => {
    await expect(
      authenticate(db, { username: "faisal", password: "wrongpass1" }),
    ).resolves.toBeNull();
  });

  it("returns null for an unknown user", async () => {
    await expect(
      authenticate(db, { username: "nobody", password: "password123" }),
    ).resolves.toBeNull();
  });

  it("returns null for input that fails validation", async () => {
    await expect(
      authenticate(db, { username: 42, password: null }),
    ).resolves.toBeNull();
  });
});
