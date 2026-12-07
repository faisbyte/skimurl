// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";

import {
  forgetGuestLinks,
  GUEST_LINKS_KEY,
  guestLinkTokens,
  rememberGuestLink,
} from "./guest-links";

beforeEach(() => {
  localStorage.clear();
});

describe("guest link tokens", () => {
  it("starts empty", () => {
    expect(guestLinkTokens()).toEqual([]);
  });

  it("remembers tokens in the order they were made", () => {
    rememberGuestLink("a");
    rememberGuestLink("b");
    expect(guestLinkTokens()).toEqual(["a", "b"]);
  });

  it("does not store the same token twice", () => {
    rememberGuestLink("a");
    rememberGuestLink("a");
    expect(guestLinkTokens()).toEqual(["a"]);
  });

  it("keeps only the newest 100", () => {
    for (let i = 0; i < 105; i++) rememberGuestLink(`t${i}`);
    const tokens = guestLinkTokens();
    expect(tokens).toHaveLength(100);
    expect(tokens[0]).toBe("t5");
    expect(tokens.at(-1)).toBe("t104");
  });

  it("forgets the given tokens and keeps the rest", () => {
    rememberGuestLink("a");
    rememberGuestLink("b");
    rememberGuestLink("c");
    forgetGuestLinks(["a", "c"]);
    expect(guestLinkTokens()).toEqual(["b"]);
  });

  it("treats corrupted storage as empty", () => {
    localStorage.setItem(GUEST_LINKS_KEY, "{not json");
    expect(guestLinkTokens()).toEqual([]);
    localStorage.setItem(GUEST_LINKS_KEY, JSON.stringify({ a: 1 }));
    expect(guestLinkTokens()).toEqual([]);
    localStorage.setItem(GUEST_LINKS_KEY, JSON.stringify(["ok", 5, null]));
    expect(guestLinkTokens()).toEqual(["ok"]);
  });

  it("does not throw when storage is unavailable", () => {
    const broken = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    } as unknown as Storage;
    expect(guestLinkTokens(broken)).toEqual([]);
    expect(() => rememberGuestLink("a", broken)).not.toThrow();
    expect(() => forgetGuestLinks(["a"], broken)).not.toThrow();
  });
});
