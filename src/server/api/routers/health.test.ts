import { describe, expect, it } from "vitest";

import { createCaller } from "~/server/api/root";

describe("health router", () => {
  it("reports ok", async () => {
    const caller = createCaller({
      db: {} as never,
      session: null,
      headers: new Headers(),
    });
    await expect(caller.health.ping()).resolves.toEqual({ ok: true });
  });
});
