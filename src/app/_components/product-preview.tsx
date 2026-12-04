import { ClicksChart } from "~/app/dashboard/_components/clicks-chart";
import { ShortLink } from "~/app/dashboard/_components/short-link";

const DAY = 24 * 60 * 60 * 1000;

/** Thirty days of believable traffic for a link shared on launch day. */
function sampleSeries(today: Date) {
  return Array.from({ length: 30 }, (_, i) => {
    const date = new Date(today.getTime() - (29 - i) * DAY);
    const weekend = [0, 6].includes(date.getUTCDay()) ? 0.65 : 1;
    const launch = i >= 21 ? 46 * Math.exp(-(i - 21) / 4) : 0;
    const wave = 6 * Math.sin(i * 1.7) + 4 * Math.cos(i * 0.9);
    return {
      date: date.toISOString().slice(0, 10),
      clicks: Math.max(4, Math.round((18 + i * 0.6 + wave) * weekend + launch)),
    };
  });
}

const REFERRERS = [
  { name: "x.com", share: 41 },
  { name: "linkedin.com", share: 27 },
  { name: "Direct", share: 18 },
];

export function ProductPreview({ origin }: { origin: string }) {
  const data = sampleSeries(new Date());
  const total = data.reduce((sum, d) => sum + d.clicks, 0);

  return (
    <div
      aria-hidden
      className="min-w-0 overflow-hidden rounded-2xl border border-line bg-card shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
    >
      <div className="flex flex-col overflow-hidden border-b border-line sm:flex-row">
        <p className="min-w-0 truncate px-5 py-4 text-sm text-ink-3 line-through decoration-ink-3/40 sm:flex-1">
          example.com/blog/2026/12/introducing-our-spring-collection?utm_source=newsletter
        </p>
        <div className="flex items-center border-t border-dashed border-line-strong bg-ember-wash/60 px-5 py-4 sm:border-t-0 sm:border-l">
          <ShortLink origin={origin} slug="spring" />
        </div>
      </div>

      <div className="px-5 pt-5">
        <p className="text-sm text-ink-2">Clicks, last 30 days</p>
        <p className="mt-2 text-[28px] leading-none font-medium text-ink tabular-nums">
          {total.toLocaleString("en-US")}
        </p>
      </div>
      <div className="px-1 pt-2 sm:px-3">
        <ClicksChart data={data} />
      </div>

      <ul className="grid grid-cols-3 gap-4 border-t border-line px-5 py-4">
        {REFERRERS.map((r) => (
          <li key={r.name} className="flex min-w-0 flex-col gap-2">
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="truncate text-ink">{r.name}</span>
              <span className="font-mono text-ink-3">{r.share}%</span>
            </div>
            <div className="h-1 rounded-full bg-raised">
              <div
                className="h-1 rounded-full bg-ink/50"
                style={{ width: `${r.share}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
