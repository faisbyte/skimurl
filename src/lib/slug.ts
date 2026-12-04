export const SLUG_ALPHABET =
  "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

/** Paths the app uses itself, so they can never be short links. */
export const RESERVED_SLUGS = [
  "api",
  "dashboard",
  "links",
  "login",
  "logout",
  "signin",
  "signout",
  "signup",
  "register",
  "settings",
  "_next",
  "favicon.ico",
];

const CUSTOM_SLUG_PATTERN = /^[A-Za-z0-9_-]+$/;

export function generateSlug(length = 7): string {
  // Rejection sampling keeps every character equally likely.
  const limit = 256 - (256 % SLUG_ALPHABET.length);
  let slug = "";
  while (slug.length < length) {
    const bytes = crypto.getRandomValues(new Uint8Array(length * 2));
    for (const byte of bytes) {
      if (byte >= limit) continue;
      slug += SLUG_ALPHABET[byte % SLUG_ALPHABET.length];
      if (slug.length === length) break;
    }
  }
  return slug;
}

export type SlugCheck = { ok: true } | { ok: false; reason: string };

export function validateCustomSlug(slug: string): SlugCheck {
  if (slug.length < 3)
    return { ok: false, reason: "Use at least 3 characters." };
  if (slug.length > 32)
    return { ok: false, reason: "Use 32 characters or fewer." };
  if (!CUSTOM_SLUG_PATTERN.test(slug)) {
    return { ok: false, reason: "Only letters, numbers, - and _ are allowed." };
  }
  if (RESERVED_SLUGS.includes(slug.toLowerCase())) {
    return { ok: false, reason: "That alias is reserved." };
  }
  return { ok: true };
}
