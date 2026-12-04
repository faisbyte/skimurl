// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BreakdownList } from "./breakdown-list";

describe("BreakdownList", () => {
  it("lists each slice with its count and share", () => {
    render(
      <BreakdownList
        title="Referrers"
        total={4}
        rows={[
          { name: "twitter.com", clicks: 3 },
          { name: "Direct", clicks: 1 },
        ]}
      />,
    );
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent("twitter.com");
    expect(items[0]).toHaveTextContent("3");
    expect(items[0]).toHaveTextContent("75%");
  });

  it("can relabel names, such as country codes", () => {
    render(
      <BreakdownList
        title="Countries"
        total={1}
        rows={[{ name: "PK", clicks: 1 }]}
        label={(n) => (n === "PK" ? "Pakistan" : n)}
      />,
    );
    expect(screen.getByText("Pakistan")).toBeInTheDocument();
  });

  it("says when there is nothing to show", () => {
    render(<BreakdownList title="Referrers" total={0} rows={[]} />);
    expect(screen.getByText("No clicks in this period")).toBeInTheDocument();
  });
});
