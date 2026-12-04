// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { ClicksChart } from "./clicks-chart";

const data = [
  { date: "2026-12-02", clicks: 4 },
  { date: "2026-12-03", clicks: 0 },
  { date: "2026-12-04", clicks: 12 },
];

describe("ClicksChart", () => {
  it("describes the range for screen readers", () => {
    render(<ClicksChart data={data} />);
    expect(
      screen.getByRole("img", { name: "Clicks per day, Dec 2 to Dec 4" }),
    ).toBeInTheDocument();
  });

  it("includes every day in a data table", () => {
    render(<ClicksChart data={data} />);
    const table = screen.getByRole("table");
    expect(within(table).getAllByRole("row")).toHaveLength(4);
    expect(within(table).getByText("Dec 4")).toBeInTheDocument();
    expect(within(table).getByText("12")).toBeInTheDocument();
  });

  it("shows a tooltip for the hovered day", async () => {
    const user = userEvent.setup();
    render(<ClicksChart data={data} />);
    await user.hover(screen.getAllByTestId("chart-hit")[2]!);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Dec 412 clicks");
  });

  it("uses the singular for one click", async () => {
    const user = userEvent.setup();
    render(<ClicksChart data={[{ date: "2026-12-04", clicks: 1 }, ...data]} />);
    await user.hover(screen.getAllByTestId("chart-hit")[0]!);
    expect(screen.getByRole("tooltip")).toHaveTextContent("1 click");
  });
});
