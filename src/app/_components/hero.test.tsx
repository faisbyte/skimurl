// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SiteHeader, TrackPrompt } from "./hero";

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

describe("TrackPrompt", () => {
  it("invites the guest to sign up or sign in to track the link", () => {
    render(<TrackPrompt />);
    expect(screen.getByText(/see who clicks it/i)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Create an account" }),
    ).toHaveAttribute("href", "/signup");
    expect(screen.getByRole("link", { name: "sign in" })).toHaveAttribute(
      "href",
      "/login",
    );
  });
});
