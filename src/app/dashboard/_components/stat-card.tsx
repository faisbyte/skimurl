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
    <div className={`rounded-xl border border-line bg-card p-5 ${className}`}>
      <p className="text-sm text-ink-2">{label}</p>
      <p className="mt-2 text-[28px] leading-none font-medium text-ink tabular-nums">
        {formatNumber(value)}
      </p>
      {change && (
        <p className={`mt-3 text-xs ${TONES[change.tone]}`}>{change.text}</p>
      )}
    </div>
  );
}
