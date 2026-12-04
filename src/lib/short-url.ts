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
