const numberFormat = new Intl.NumberFormat("en-US");
const dayFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

export function formatNumber(value: number): string {
  return numberFormat.format(value);
}

/** "2026-12-04" -> "Dec 4", read as a UTC calendar day. */
export function formatDay(isoDay: string): string {
  return dayFormat.format(new Date(`${isoDay}T00:00:00Z`));
}

export type Slice = { name: string; clicks: number };

export type Change = { text: string; tone: "up" | "down" | "flat" };

export function formatChange(
  current: number,
  previous: number,
  days: number,
): Change {
  const period = `previous ${days} days`;
  if (previous === 0) {
    return current === 0
      ? { text: "No clicks in either period", tone: "flat" }
      : { text: `${formatNumber(current)} more than ${period}`, tone: "up" };
  }
  const pct = Math.round(((current - previous) / previous) * 100);
  if (pct === 0) return { text: `Same as ${period}`, tone: "flat" };
  return pct > 0
    ? { text: `+${pct}% vs ${period}`, tone: "up" }
    : { text: `−${Math.abs(pct)}% vs ${period}`, tone: "down" };
}

export function shareOf(part: number, total: number): number {
  return total === 0 ? 0 : Math.round((part / total) * 100);
}

export function countryName(code: string): string {
  if (!/^[A-Z]{2}$/.test(code)) return code;
  return regionNames.of(code) ?? code;
}
