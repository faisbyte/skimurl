export type Device = "mobile" | "tablet" | "desktop";

export type Visitor = {
  referrer: string | null;
  country: string | null;
  device: Device;
  browser: string;
  isBot: boolean;
};

const BOT_PATTERN =
  /bot|crawl|spider|slurp|preview|facebookexternalhit|embedly|whatsapp|telegram|discord|headless|curl|wget|python-requests/i;

// Order matters: Edge and Opera also claim to be Chrome, Chrome claims Safari.
const BROWSERS: [string, RegExp][] = [
  ["Edge", /Edg(e|A|iOS)?\//],
  ["Opera", /OPR\/|Opera/],
  ["Samsung Internet", /SamsungBrowser\//],
  ["Firefox", /Firefox\/|FxiOS\//],
  ["Chrome", /Chrome\/|CriOS\//],
  ["Safari", /Safari\//],
];

function deviceFrom(ua: string): Device {
  if (/iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) {
    return "tablet";
  }
  if (/Mobi|iPhone|iPod/i.test(ua)) return "mobile";
  return "desktop";
}

function browserFrom(ua: string): string {
  return BROWSERS.find(([, pattern]) => pattern.test(ua))?.[0] ?? "Other";
}

function referrerFrom(value: string | null): string | null {
  if (!value) return null;
  try {
    return new URL(value).hostname.replace(/^www\./, "") || null;
  } catch {
    return null;
  }
}

function countryFrom(value: string | null): string | null {
  return value && /^[A-Z]{2}$/.test(value) ? value : null;
}

/** Summarises a request into the anonymous facts we keep about a click. */
export function describeVisitor(headers: Headers): Visitor {
  const ua = headers.get("user-agent") ?? "";
  return {
    referrer: referrerFrom(headers.get("referer")),
    country: countryFrom(headers.get("x-vercel-ip-country")),
    device: deviceFrom(ua),
    browser: browserFrom(ua),
    isBot: BOT_PATTERN.test(ua),
  };
}
