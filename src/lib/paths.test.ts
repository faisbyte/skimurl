import { describe, expect, it } from "vitest";

import { afterAuthPath, authPath } from "./paths";

describe("authPath", () => {
  it("returns the bare page without a pending link", () => {
    expect(authPath("/signup")).toBe("/signup");
    expect(authPath("/login", "   ")).toBe("/login");
  });

  it("carries a pending link through sign up", () => {
    expect(authPath("/signup", "example.com/a?b=c")).toBe(
      "/signup?url=example.com%2Fa%3Fb%3Dc",
    );
  });
});

describe("afterAuthPath", () => {
  it("goes to the dashboard", () => {
    expect(afterAuthPath()).toBe("/dashboard");
  });

  it("pre-fills the pending link on the dashboard", () => {
    expect(afterAuthPath("https://example.com/x")).toBe(
      "/dashboard?url=https%3A%2F%2Fexample.com%2Fx",
    );
  });
});
