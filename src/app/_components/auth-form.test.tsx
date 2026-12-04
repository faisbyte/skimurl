// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { type Credentials } from "~/lib/credentials";
import { AuthForm } from "./auth-form";

type Submit = (values: Credentials) => Promise<string | null>;

function setup(
  mode: "login" | "signup",
  onSubmit = vi.fn<Submit>(async () => null),
) {
  const user = userEvent.setup();
  render(<AuthForm mode={mode} onSubmit={onSubmit} />);
  return { user, onSubmit };
}

describe("AuthForm", () => {
  it("labels the submit button for signing in", () => {
    setup("login");
    expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
  });

  it("labels the submit button for creating an account", () => {
    setup("signup");
    expect(
      screen.getByRole("button", { name: "Create account" }),
    ).toBeInTheDocument();
  });

  it("submits the username and password", async () => {
    const { user, onSubmit } = setup("login");
    await user.type(screen.getByLabelText("Username"), "faisal");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(onSubmit).toHaveBeenCalledWith({
      username: "faisal",
      password: "password123",
    });
  });

  it("shows the error message returned by onSubmit", async () => {
    const { user } = setup(
      "login",
      vi.fn<Submit>(async () => "Wrong username or password"),
    );
    await user.type(screen.getByLabelText("Username"), "faisal");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Wrong username or password",
    );
  });

  it("validates sign-up input before submitting", async () => {
    const { user, onSubmit } = setup("signup");
    await user.type(screen.getByLabelText("Username"), "faisal");
    await user.type(screen.getByLabelText("Password"), "short");
    await user.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Passwords need at least 8 characters.",
    );
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("disables the button while the request is in flight", async () => {
    let finish: (value: string | null) => void = () => undefined;
    const onSubmit = vi.fn<Submit>(
      () => new Promise<string | null>((resolve) => (finish = resolve)),
    );
    const { user } = setup("login", onSubmit);
    await user.type(screen.getByLabelText("Username"), "faisal");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(screen.getByRole("button", { name: "Signing in" })).toBeDisabled();
    finish(null);
  });
});
