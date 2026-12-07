"use client";

import { useEffect, useRef, useState } from "react";

import { forgetGuestLinks, guestLinkTokens } from "~/lib/guest-links";

type Props = {
  /** Resolves to how many links were added to the account. */
  claim: (tokens: string[]) => Promise<number>;
  onClaimed?: (count: number) => void;
};

/** Moves links this browser shortened as a guest into the signed-in account. */
export function ClaimGuestLinks({ claim, onClaimed }: Props) {
  const [claimed, setClaimed] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const tokens = guestLinkTokens();
    if (tokens.length === 0) return;

    claim(tokens)
      .then((count) => {
        forgetGuestLinks(tokens);
        if (count > 0) {
          setClaimed(count);
          onClaimed?.(count);
        }
      })
      .catch(() => {
        // Keep the tokens and try again on the next visit.
      });
  }, [claim, onClaimed]);

  if (claimed === 0) return null;
  return (
    <p
      role="status"
      className="rounded-lg border border-line bg-card px-4 py-3 text-sm text-ink-2"
    >
      Added {claimed} {claimed === 1 ? "link" : "links"} you shortened before
      signing in
    </p>
  );
}
