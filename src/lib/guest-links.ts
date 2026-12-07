/**
 * Claim tokens for links a guest made in this browser. After they sign in,
 * the dashboard sends these to link.claim so the links join their account.
 */
export const GUEST_LINKS_KEY = "skimurl:guest-links";
const MAX_TOKENS = 100;

function defaultStorage(): Storage | undefined {
  return typeof window === "undefined" ? undefined : window.localStorage;
}

export function guestLinkTokens(storage = defaultStorage()): string[] {
  try {
    const parsed: unknown = JSON.parse(
      storage?.getItem(GUEST_LINKS_KEY) ?? "[]",
    );
    return Array.isArray(parsed)
      ? parsed.filter((t): t is string => typeof t === "string")
      : [];
  } catch {
    return [];
  }
}

function save(tokens: string[], storage: Storage | undefined) {
  try {
    storage?.setItem(
      GUEST_LINKS_KEY,
      JSON.stringify(tokens.slice(-MAX_TOKENS)),
    );
  } catch {
    // Private browsing or full storage: the link still works, it just can't be claimed.
  }
}

export function rememberGuestLink(token: string, storage = defaultStorage()) {
  const tokens = guestLinkTokens(storage).filter((t) => t !== token);
  save([...tokens, token], storage);
}

export function forgetGuestLinks(tokens: string[], storage = defaultStorage()) {
  const done = new Set(tokens);
  save(
    guestLinkTokens(storage).filter((t) => !done.has(t)),
    storage,
  );
}
