// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ShortenForm, type CreateResult } from "./shorten-form";

type OnCreate = (input: {
  url: string;
  alias?: string;
}) => Promise<CreateResult>;

function setup(
  onCreate = vi.fn<OnCreate>(async () => ({ ok: true, slug: "abc1234" })),
  defaultUrl?: string,
) {
  const user = userEvent.setup();
  render(
    <ShortenForm
      origin="https://skim.example"
      onCreate={onCreate}
      defaultUrl={defaultUrl}
    />,
  );
  return { user, onCreate };
}

describe("ShortenForm", () => {
  it("submits the URL", async () => {
    const { user, onCreate } = setup();
    await user.type(
      screen.getByLabelText("Long link"),
      "example.com/a/long/path",
    );
    await user.click(screen.getByRole("button", { name: "Shorten" }));
    expect(onCreate).toHaveBeenCalledWith({ url: "example.com/a/long/path" });
  });

  it("hides the alias field until asked for", async () => {
    const { user, onCreate } = setup();
    expect(screen.queryByLabelText("Custom alias")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Add custom alias" }));
    await user.type(screen.getByLabelText("Long link"), "example.com");
    await user.type(screen.getByLabelText("Custom alias"), "launch");
    await user.click(screen.getByRole("button", { name: "Shorten" }));
    expect(onCreate).toHaveBeenCalledWith({
      url: "example.com",
      alias: "launch",
    });
  });

  it("shows the new short link and clears the input", async () => {
    const { user } = setup();
    await user.type(screen.getByLabelText("Long link"), "example.com");
    await user.click(screen.getByRole("button", { name: "Shorten" }));
    expect(await screen.findByText("abc1234")).toBeInTheDocument();
    expect(screen.getByLabelText("Long link")).toHaveValue("");
  });

  it("shows the error from the server", async () => {
    const { user } = setup(
      vi.fn<OnCreate>(async () => ({
        ok: false,
        error: "That alias is already in use.",
      })),
    );
    await user.type(screen.getByLabelText("Long link"), "example.com");
    await user.click(screen.getByRole("button", { name: "Shorten" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "That alias is already in use.",
    );
  });

  it("starts with a URL passed in from the landing page", () => {
    setup(undefined, "https://example.com/from-home");
    expect(screen.getByLabelText("Long link")).toHaveValue(
      "https://example.com/from-home",
    );
  });
});

describe("ShortenForm for guests", () => {
  it("can hide the custom alias option", () => {
    render(
      <ShortenForm
        origin="https://skim.example"
        onCreate={vi.fn<OnCreate>()}
        allowAlias={false}
      />,
    );
    expect(
      screen.queryByRole("button", { name: "Add custom alias" }),
    ).not.toBeInTheDocument();
  });

  it("shows a note under the result only after shortening", async () => {
    const user = userEvent.setup();
    render(
      <ShortenForm
        origin="https://skim.example"
        onCreate={vi.fn<OnCreate>(async () => ({ ok: true, slug: "abc1234" }))}
        resultNote={<p>Track this link</p>}
      />,
    );
    expect(screen.queryByText("Track this link")).not.toBeInTheDocument();
    await user.type(screen.getByLabelText("Long link"), "example.com");
    await user.click(screen.getByRole("button", { name: "Shorten" }));
    expect(await screen.findByText("Track this link")).toBeInTheDocument();
  });
});
