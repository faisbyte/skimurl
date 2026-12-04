/** Sign-in or sign-up page, carrying a link the visitor pasted before signing in. */
export function authPath(page: "/login" | "/signup", pendingUrl?: string) {
  const url = pendingUrl?.trim();
  return url ? `${page}?url=${encodeURIComponent(url)}` : page;
}

/** Where to land after signing in: the dashboard, pre-filled with any pending link. */
export function afterAuthPath(pendingUrl?: string) {
  const url = pendingUrl?.trim();
  return url ? `/dashboard?url=${encodeURIComponent(url)}` : "/dashboard";
}
