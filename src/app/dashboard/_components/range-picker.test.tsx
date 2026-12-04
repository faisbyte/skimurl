// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { parseRange, RangePicker } from "./range-picker";

describe("RangePicker", () => {
  it("links to each range and marks the current one", () => {
    render(<RangePicker days={30} basePath="/dashboard/links/3" />);
    expect(screen.getByRole("link", { name: "7 days" })).toHaveAttribute(
      "href",
      "/dashboard/links/3?days=7",
    );
    expect(screen.getByRole("link", { name: "30 days" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "90 days" })).not.toHaveAttribute(
      "aria-current",
    );
  });
});

describe("parseRange", () => {
  it("accepts the supported windows", () => {
    expect(parseRange("7")).toBe(7);
    expect(parseRange(["90"])).toBe(90);
  });

  it("falls back to 30 days for anything else", () => {
    expect(parseRange(undefined)).toBe(30);
    expect(parseRange("14")).toBe(30);
    expect(parseRange("abc")).toBe(30);
  });
});
