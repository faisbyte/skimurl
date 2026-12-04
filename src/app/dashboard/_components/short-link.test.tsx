// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { CopyButton, ShortLink } from "./short-link";

describe("ShortLink", () => {
  it("shows the host and slug without the protocol", () => {
    render(<ShortLink origin="https://skim.example" slug="abc1234" />);
    expect(
      screen.getByText("abc1234").closest("span[data-short-link]"),
    ).toHaveTextContent("skim.example/abc1234");
  });
});

describe("CopyButton", () => {
  it("copies the text and confirms", async () => {
    const user = userEvent.setup();
    render(<CopyButton text="https://skim.example/abc1234" />);
    await user.click(screen.getByRole("button", { name: "Copy short link" }));
    await expect(navigator.clipboard.readText()).resolves.toBe(
      "https://skim.example/abc1234",
    );
    expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
  });
});
