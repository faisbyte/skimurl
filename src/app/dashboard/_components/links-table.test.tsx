// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { LinksTable } from "./links-table";

const links = [
  {
    id: 2,
    slug: "launch",
    url: "https://example.com/blog/2026/12/launching-our-new-thing",
    clicks: 1204,
    createdAt: new Date("2026-12-03T10:00:00Z"),
  },
  {
    id: 1,
    slug: "abc1234",
    url: "https://github.com/faisbyte/skimurl",
    clicks: 0,
    createdAt: new Date("2026-11-20T10:00:00Z"),
  },
];

function setup(onDelete = vi.fn(async () => undefined)) {
  const user = userEvent.setup();
  render(
    <LinksTable
      links={links}
      origin="https://skim.example"
      onDelete={onDelete}
    />,
  );
  return { user, onDelete };
}

describe("LinksTable", () => {
  it("renders a row per link with its clicks", () => {
    setup();
    const rows = screen.getAllByRole("row").slice(1);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent("launch");
    expect(rows[0]).toHaveTextContent("1,204");
    expect(rows[0]).toHaveTextContent("Dec 3");
  });

  it("links each row to its stats page", () => {
    setup();
    expect(
      screen.getByRole("link", { name: "Stats for launch" }),
    ).toHaveAttribute("href", "/dashboard/links/2");
  });

  it("asks for confirmation before deleting", async () => {
    const { user, onDelete } = setup();
    await user.click(screen.getByRole("button", { name: "Delete launch" }));
    expect(onDelete).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Confirm delete" }));
    expect(onDelete).toHaveBeenCalledWith(2);
  });

  it("can cancel a delete", async () => {
    const { user, onDelete } = setup();
    await user.click(screen.getByRole("button", { name: "Delete launch" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onDelete).not.toHaveBeenCalled();
    expect(
      screen.getByRole("button", { name: "Delete launch" }),
    ).toBeInTheDocument();
  });

  it("shows an empty state", () => {
    render(
      <LinksTable
        links={[]}
        origin="https://skim.example"
        onDelete={vi.fn()}
      />,
    );
    expect(screen.getByText("No links yet")).toBeInTheDocument();
  });
});
