// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { GuestShortenForm, SiteHeader } from "./hero";

describe("SiteHeader", () => {
  it("offers sign in and sign up to guests", () => {
    render(<SiteHeader signedIn={false} />);
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute(
      "href",
      "/login",
    );
    expect(
      screen.getByRole("link", { name: "Create account" }),
    ).toHaveAttribute("href", "/signup");
  });

  it("links signed-in people to their dashboard", () => {
    render(<SiteHeader signedIn />);
    expect(screen.getByRole("link", { name: "Dashboard" })).toHaveAttribute(
      "href",
      "/dashboard",
    );
    expect(
      screen.queryByRole("link", { name: "Sign in" }),
    ).not.toBeInTheDocument();
  });
});

describe("GuestShortenForm", () => {
  it("hands the pasted link on for sign up", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<GuestShortenForm onSubmit={onSubmit} />);
    await user.type(screen.getByLabelText("Long link"), " example.com/long ");
    await user.click(screen.getByRole("button", { name: "Shorten" }));
    expect(onSubmit).toHaveBeenCalledWith("example.com/long");
  });

  it("ignores an empty submission", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<GuestShortenForm onSubmit={onSubmit} />);
    await user.click(screen.getByRole("button", { name: "Shorten" }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("explains that shortening needs an account", () => {
    render(<GuestShortenForm onSubmit={vi.fn()} />);
    expect(screen.getByText(/free account/i)).toBeInTheDocument();
  });
});
