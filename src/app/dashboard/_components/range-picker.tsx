import Link from "next/link";

export const RANGES = [7, 30, 90] as const;
export type RangeDays = (typeof RANGES)[number];

export function parseRange(value: string | string[] | undefined): RangeDays {
  const n = Number(Array.isArray(value) ? value[0] : value);
  return (RANGES as readonly number[]).includes(n) ? (n as RangeDays) : 30;
}

export function RangePicker({
  days,
  basePath,
}: {
  days: RangeDays;
  basePath: string;
}) {
  return (
    <nav
      aria-label="Date range"
      className="bg-raised inline-flex rounded-lg p-1"
    >
      {RANGES.map((option) => {
        const current = option === days;
        return (
          <Link
            key={option}
            href={`${basePath}?days=${option}`}
            aria-current={current ? "page" : undefined}
            scroll={false}
            className={`ease-out-soft inline-flex h-8 items-center rounded-md px-3 text-sm transition-colors duration-150 ${
              current
                ? "bg-card text-ink shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                : "text-ink-2 hover:text-ink"
            }`}
          >
            {option} days
          </Link>
        );
      })}
    </nav>
  );
}
