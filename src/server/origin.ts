import "server-only";

import { headers } from "next/headers";

import { env } from "~/env";
import { originFrom, resolveSiteUrl } from "~/lib/short-url";

export async function getOrigin() {
  return originFrom(
    await headers(),
    resolveSiteUrl({ nodeEnv: env.NODE_ENV, siteUrl: env.SITE_URL }),
  );
}
