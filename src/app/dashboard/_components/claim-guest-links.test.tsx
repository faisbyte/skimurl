// @vitest-environment jsdom
import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { guestLinkTokens, rememberGuestLink } from "~/lib/guest-links";
import { ClaimGuestLinks } from "./claim-guest-links";

type Claim = (tokens: string[]) => Promise<number>;

beforeEach(() => {
  localStorage.clear();
});

describe("ClaimGuestLinks", () => {
  it("does nothing when the browser has no guest links", () => {
    const claim = vi.fn<Claim>();
    render(<ClaimGuestLinks claim={claim} />);
    expect(claim).not.toHaveBeenCalled();
  });

  it("claims stored guest links, clears them and says so", async () => {
    rememberGuestLink("a");
    rememberGuestLink("b");
    const claim = vi.fn<Claim>(async () => 2);
    const onClaimed = vi.fn();
    render(<ClaimGuestLinks claim={claim} onClaimed={onClaimed} />);

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Added 2 links you shortened before signing in",
    );
    expect(claim).toHaveBeenCalledWith(["a", "b"]);
    expect(onClaimed).toHaveBeenCalledWith(2);
    expect(guestLinkTokens()).toEqual([]);
  });

  it("uses the singular for one link", async () => {
    rememberGuestLink("a");
    render(<ClaimGuestLinks claim={async () => 1} />);
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Added 1 link you shortened before signing in",
    );
  });

  it("stays quiet when nothing could be claimed", async () => {
    rememberGuestLink("stale");
    const onClaimed = vi.fn();
    render(<ClaimGuestLinks claim={async () => 0} onClaimed={onClaimed} />);
    await waitFor(() => expect(guestLinkTokens()).toEqual([]));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(onClaimed).not.toHaveBeenCalled();
  });

  it("keeps the tokens to retry later if the claim fails", async () => {
    rememberGuestLink("a");
    const claim = vi.fn<Claim>(async () => {
      throw new Error("offline");
    });
    render(<ClaimGuestLinks claim={claim} />);
    await waitFor(() => expect(claim).toHaveBeenCalled());
    expect(guestLinkTokens()).toEqual(["a"]);
  });
});
