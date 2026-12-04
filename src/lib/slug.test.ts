import { describe, expect, it } from "vitest";

import {
  generateSlug,
  RESERVED_SLUGS,
  SLUG_ALPHABET,
  validateCustomSlug,
} from "./slug";

describe("generateSlug", () => {
  it("returns 7 characters by default", () => {
    expect(generateSlug()).toHaveLength(7);
  });

  it("respects a custom length", () => {
    expect(generateSlug(10)).toHaveLength(10);
  });

  it("only uses URL-safe alphanumeric characters", () => {
    for (let i = 0; i < 200; i++) {
      for (const ch of generateSlug()) {
        expect(SLUG_ALPHABET).toContain(ch);
      }
    }
  });

  it("produces different values across calls", () => {
    const seen = new Set(Array.from({ length: 1000 }, () => generateSlug()));
    expect(seen.size).toBe(1000);
  });
});

describe("validateCustomSlug", () => {
  it("accepts letters, numbers, dashes and underscores", () => {
    expect(validateCustomSlug("my-link_2")).toEqual({ ok: true });
  });

  it("rejects slugs shorter than 3 characters", () => {
    expect(validateCustomSlug("ab")).toEqual({
      ok: false,
      reason: "Use at least 3 characters.",
    });
  });

  it("rejects slugs longer than 32 characters", () => {
    expect(validateCustomSlug("a".repeat(33))).toEqual({
      ok: false,
      reason: "Use 32 characters or fewer.",
    });
  });

  it("rejects characters outside the allowed set", () => {
    expect(validateCustomSlug("hello world")).toEqual({
      ok: false,
      reason: "Only letters, numbers, - and _ are allowed.",
    });
    expect(validateCustomSlug("a/b/c")).toMatchObject({ ok: false });
  });

  it("rejects reserved paths regardless of case", () => {
    expect(RESERVED_SLUGS).toContain("dashboard");
    expect(validateCustomSlug("Dashboard")).toEqual({
      ok: false,
      reason: "That alias is reserved.",
    });
    expect(validateCustomSlug("api")).toMatchObject({ ok: false });
  });
});
