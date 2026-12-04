import { type Db } from "~/server/db";
import { links } from "~/server/db/schema";
import { generateSlug, validateCustomSlug } from "~/lib/slug";
import { normalizeUrl } from "~/lib/url";

const MAX_SLUG_ATTEMPTS = 5;

const MESSAGES = {
  INVALID_URL: "Enter a web address like example.com/page",
  ALIAS_TAKEN: "That alias is already in use.",
  SLUG_EXHAUSTED: "Could not find a free short code. Try again.",
} as const;

export class LinkError extends Error {
  constructor(
    public readonly code: keyof typeof MESSAGES | "INVALID_ALIAS",
    message?: string,
  ) {
    super(message ?? MESSAGES[code as keyof typeof MESSAGES]);
    this.name = "LinkError";
  }
}

export type NewLink = { url: string; alias?: string };

function isUniqueViolation(error: unknown): boolean {
  for (let e: unknown = error; e instanceof Error; e = e.cause) {
    if (e.message.includes("UNIQUE constraint failed")) return true;
  }
  return false;
}

async function insert(db: Db, userId: string, url: string, slug: string) {
  const [link] = await db
    .insert(links)
    .values({ userId, url, slug })
    .returning();
  return link!;
}

export async function createLink(
  db: Db,
  userId: string,
  input: NewLink,
  generate: () => string = generateSlug,
) {
  const url = normalizeUrl(input.url);
  if (!url) throw new LinkError("INVALID_URL");

  const alias = input.alias?.trim();
  if (alias) {
    const check = validateCustomSlug(alias);
    if (!check.ok) throw new LinkError("INVALID_ALIAS", check.reason);
    try {
      return await insert(db, userId, url, alias);
    } catch (error) {
      if (isUniqueViolation(error)) throw new LinkError("ALIAS_TAKEN");
      throw error;
    }
  }

  for (let attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt++) {
    try {
      return await insert(db, userId, url, generate());
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;
    }
  }
  throw new LinkError("SLUG_EXHAUSTED");
}
