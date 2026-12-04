import { eq } from "drizzle-orm";

import { describeVisitor } from "~/lib/visitor";
import { type Db } from "~/server/db";
import { clicks, links } from "~/server/db/schema";

/** Looks up a short link, records the visit, and returns where to send the visitor. */
export async function followLink(
  db: Db,
  slug: string,
  headers: Headers,
): Promise<string | null> {
  const link = await db.query.links.findFirst({
    where: eq(links.slug, slug),
    columns: { id: true, url: true },
  });
  if (!link) return null;

  const { isBot, ...visit } = describeVisitor(headers);
  if (!isBot) {
    await db.insert(clicks).values({ linkId: link.id, ...visit });
  }
  return link.url;
}
