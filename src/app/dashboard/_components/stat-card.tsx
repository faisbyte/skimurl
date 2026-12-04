import { formatNumber, type Change } from "~/lib/format";

const TONES = {
  up: "text-good",
  down: "text-bad",
  flat: "text-ink-3",
} as const;

export function StatCard({
  label,
  value,
  change,
  className = "",
}: {
  className?: string;
  label: string;
  value: number;
  change?: Change;
}) {
  return (
    <div className="border-line bg-card rounded-xl border p-5">
      <p className="text-ink-2 text-sm">{label}</p>
      <p className="text-ink mt-2 text-[28px] leading-none font-medium tabular-nums">
        {formatNumber(value)}
      </p>
      {change && (
        <p className={`mt-3 text-xs ${TONES[change.tone]}`}>{change.text}</p>
      )}
    </div>
  );
}
