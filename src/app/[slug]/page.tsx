import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";

import { db } from "~/server/db";
import { followLink } from "~/server/redirect";

export const dynamic = "force-dynamic";

export default async function ShortLinkPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const destination = await followLink(db, slug, await headers());
  if (!destination) notFound();
  redirect(destination);
}
