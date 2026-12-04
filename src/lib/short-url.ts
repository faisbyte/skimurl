export function shortUrl(origin: string, slug: string): string {
  return `${origin.replace(/\/+$/, "")}/${slug}`;
}

/** The public origin short links are served from. */
export function originFrom(headers: Headers, siteUrl?: string): string {
  if (siteUrl) return siteUrl.replace(/\/+$/, "");
  const host =
    headers.get("x-forwarded-host") ?? headers.get("host") ?? "localhost:3000";
  const proto =
    headers.get("x-forwarded-proto") ??
    (/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) ? "http" : "https");
  return `${proto}://${host}`;
}

/** Where the app is deployed; short links use this host in production. */
export const DEFAULT_SITE_URL = "https://skimurl.vercel.app";

/**
 * The fixed origin for short links, or undefined to follow the request host.
 * Production defaults to the deployed domain so preview URLs never leak into
 * links people share; development follows the host so local links work.
 */
export function resolveSiteUrl({
  nodeEnv,
  siteUrl,
}: {
  nodeEnv: string;
  siteUrl?: string;
}): string | undefined {
  if (siteUrl) return siteUrl;
  return nodeEnv === "production" ? DEFAULT_SITE_URL : undefined;
}
