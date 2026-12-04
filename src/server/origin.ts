import "server-only";

import { headers } from "next/headers";

import { env } from "~/env";
import { originFrom } from "~/lib/short-url";

export async function getOrigin() {
  return originFrom(await headers(), env.SITE_URL);
}
