import { describe, expect, it } from "vitest";

import { normalizeUrl } from "./url";

describe("normalizeUrl", () => {
  it("keeps a valid https URL as-is", () => {
    expect(normalizeUrl("https://example.com/a/b?c=1#d")).toBe(
      "https://example.com/a/b?c=1#d",
    );
  });

  it("accepts http URLs", () => {
    expect(normalizeUrl("http://example.com")).toBe("http://example.com/");
  });

  it("trims surrounding whitespace", () => {
    expect(normalizeUrl("   https://example.com/x  ")).toBe(
      "https://example.com/x",
    );
  });

  it("adds https:// when the scheme is missing", () => {
    expect(normalizeUrl("example.com/page")).toBe("https://example.com/page");
  });

  it("rejects empty input", () => {
    expect(normalizeUrl("")).toBeNull();
    expect(normalizeUrl("   ")).toBeNull();
  });

  it("rejects non-web schemes", () => {
    expect(normalizeUrl("javascript:alert(1)")).toBeNull();
    expect(normalizeUrl("ftp://example.com/file")).toBeNull();
    expect(normalizeUrl("data:text/html,hi")).toBeNull();
    expect(normalizeUrl("mailto:someone@example.com")).toBeNull();
  });

  it("rejects hosts without a dot", () => {
    expect(normalizeUrl("https://notadomain")).toBeNull();
    expect(normalizeUrl("hello")).toBeNull();
  });

  it("rejects strings containing spaces inside the host", () => {
    expect(normalizeUrl("https://exa mple.com")).toBeNull();
  });

  it("rejects URLs longer than 2048 characters", () => {
    const long = "https://example.com/" + "a".repeat(2048);
    expect(normalizeUrl(long)).toBeNull();
  });
});
