import { type Session } from "next-auth";
import { describe, expect, it } from "vitest";

import { authConfig } from "./config";

describe("authConfig", () => {
  it("uses JWT sessions so the credentials provider works", () => {
    expect(authConfig.session?.strategy).toBe("jwt");
  });

  it("sends people to /login to sign in", () => {
    expect(authConfig.pages?.signIn).toBe("/login");
  });

  it("offers only the credentials provider", () => {
    const ids = authConfig.providers.map((p) => p.id);
    expect(ids).toEqual(["credentials"]);
  });

  it("copies the user id and username onto the token at sign in", () => {
    const token = authConfig.callbacks.jwt({
      token: {},
      user: { id: "user-1", name: "faisal" },
    } as Parameters<typeof authConfig.callbacks.jwt>[0]);
    expect(token).toMatchObject({ sub: "user-1", name: "faisal" });
  });

  it("exposes the user id on the session", () => {
    const session = authConfig.callbacks.session({
      session: { user: { name: "faisal" }, expires: "" } as Session,
      token: { sub: "user-1", name: "faisal" },
    } as Parameters<typeof authConfig.callbacks.session>[0]);
    expect(session.user).toMatchObject({ id: "user-1", name: "faisal" });
  });
});
