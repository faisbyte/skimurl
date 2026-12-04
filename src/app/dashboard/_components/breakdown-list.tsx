import { formatNumber, shareOf, type Slice } from "~/lib/format";

type Props = {
  title: string;
  rows: Slice[];
  total: number;
  label?: (name: string) => string;
};

export function BreakdownList({ title, rows, total, label = (n) => n }: Props) {
  return (
    <section className="rounded-xl border border-line bg-card p-5">
      <h3 className="text-sm font-medium text-ink">{title}</h3>
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-ink-3">No clicks in this period</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {rows.map((row) => {
            const share = shareOf(row.clicks, total);
            return (
              <li key={row.name} className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="truncate text-ink">{label(row.name)}</span>
                  <span className="shrink-0 font-mono text-xs text-ink-2 tabular-nums">
                    {formatNumber(row.clicks)}
                    <span className="ml-2 inline-block w-9 text-right text-ink-3">
                      {share}%
                    </span>
                  </span>
                </div>
                <div className="h-1 rounded-full bg-raised" aria-hidden>
                  <div
                    className="h-1 rounded-full bg-ink/50"
                    style={{ width: `${Math.max(share, 2)}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
