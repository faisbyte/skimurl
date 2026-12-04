import { formatNumber, shareOf, type Slice } from "~/lib/format";

type Props = {
  title: string;
  rows: Slice[];
  total: number;
  label?: (name: string) => string;
};

export function BreakdownList({ title, rows, total, label = (n) => n }: Props) {
  return (
    <section className="border-line bg-card rounded-xl border p-5">
      <h3 className="text-ink text-sm font-medium">{title}</h3>
      {rows.length === 0 ? (
        <p className="text-ink-3 mt-4 text-sm">No clicks in this period</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {rows.map((row) => {
            const share = shareOf(row.clicks, total);
            return (
              <li key={row.name} className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="text-ink truncate">{label(row.name)}</span>
                  <span className="text-ink-2 shrink-0 font-mono text-xs tabular-nums">
                    {formatNumber(row.clicks)}
                    <span className="text-ink-3 ml-2 inline-block w-9 text-right">
                      {share}%
                    </span>
                  </span>
                </div>
                <div className="bg-raised h-1 rounded-full" aria-hidden>
                  <div
                    className="bg-ink/50 h-1 rounded-full"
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
