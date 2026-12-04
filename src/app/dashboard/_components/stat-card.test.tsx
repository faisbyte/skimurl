// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { StatCard } from "./stat-card";

describe("StatCard", () => {
  it("shows the label, figure and change", () => {
    render(
      <StatCard
        label="Clicks"
        value={1204}
        change={{ text: "+20% vs previous 30 days", tone: "up" }}
      />,
    );
    expect(screen.getByText("Clicks")).toBeInTheDocument();
    expect(screen.getByText("1,204")).toBeInTheDocument();
    expect(screen.getByText("+20% vs previous 30 days")).toBeInTheDocument();
  });
});

describe("StatCard layout", () => {
  it("applies extra classes to the card so grids can span it", () => {
    const { container } = render(
      <StatCard label="Clicks" value={1} className="col-span-2" />,
    );
    expect(container.firstChild).toHaveClass("col-span-2");
  });
});
