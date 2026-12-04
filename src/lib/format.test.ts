import { describe, expect, it } from "vitest";

import {
  countryName,
  formatChange,
  formatDay,
  formatNumber,
  shareOf,
} from "./format";

describe("formatNumber", () => {
  it("groups thousands", () => {
    expect(formatNumber(48210)).toBe("48,210");
    expect(formatNumber(0)).toBe("0");
  });
});

describe("formatDay", () => {
  it("formats an ISO day as a short month and day", () => {
    expect(formatDay("2026-12-04")).toBe("Dec 4");
  });

  it("does not shift the day across time zones", () => {
    expect(formatDay("2026-01-01")).toBe("Jan 1");
  });
});

describe("formatChange", () => {
  it("describes growth against the previous period", () => {
    expect(formatChange(120, 100, 30)).toEqual({
      text: "+20% vs previous 30 days",
      tone: "up",
    });
  });

  it("describes a drop", () => {
    expect(formatChange(75, 100, 7)).toEqual({
      text: "−25% vs previous 7 days",
      tone: "down",
    });
  });

  it("says when nothing changed", () => {
    expect(formatChange(5, 5, 7)).toEqual({
      text: "Same as previous 7 days",
      tone: "flat",
    });
  });

  it("avoids dividing by zero when the previous period was empty", () => {
    expect(formatChange(8, 0, 30)).toEqual({
      text: "8 more than previous 30 days",
      tone: "up",
    });
    expect(formatChange(0, 0, 30)).toEqual({
      text: "No clicks in either period",
      tone: "flat",
    });
  });
});

describe("shareOf", () => {
  it("returns a rounded percentage", () => {
    expect(shareOf(1, 3)).toBe(33);
  });

  it("returns 0 when the total is 0", () => {
    expect(shareOf(0, 0)).toBe(0);
  });
});

describe("countryName", () => {
  it("expands ISO codes", () => {
    expect(countryName("PK")).toBe("Pakistan");
    expect(countryName("GB")).toBe("United Kingdom");
  });

  it("passes non-codes through", () => {
    expect(countryName("Unknown")).toBe("Unknown");
  });
});
