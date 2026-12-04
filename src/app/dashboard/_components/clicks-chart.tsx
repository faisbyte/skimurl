"use client";

import { useEffect, useRef, useState } from "react";

import { formatDay, formatNumber } from "~/lib/format";

type Point = { date: string; clicks: number };

const HEIGHT = 280;
const PAD = { top: 16, right: 16, bottom: 28, left: 40 };

function niceMax(value: number): number {
  if (value <= 4) return 4;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 2.5, 5, 10].find((s) => s * magnitude * 4 >= value)!;
  return step * magnitude * 4;
}

function useWidth<T extends HTMLElement>(fallback: number) {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(Math.max(280, entry.contentRect.width));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

export function ClicksChart({ data }: { data: Point[] }) {
  const [ref, width] = useWidth<HTMLDivElement>(720);
  const [active, setActive] = useState<number | null>(null);

  const first = data[0];
  const last = data.at(-1);
  const max = niceMax(Math.max(0, ...data.map((d) => d.clicks)));
  const innerW = width - PAD.left - PAD.right;
  const innerH = HEIGHT - PAD.top - PAD.bottom;
  const step = data.length > 1 ? innerW / (data.length - 1) : 0;
  const x = (i: number) => PAD.left + (data.length > 1 ? i * step : innerW / 2);
  const y = (v: number) => PAD.top + innerH - (v / max) * innerH;

  const line = data
    .map(
      (d, i) =>
        `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(d.clicks).toFixed(1)}`,
    )
    .join("");
  const area = `${line}L${x(data.length - 1).toFixed(1)},${y(0)}L${x(0).toFixed(1)},${y(0)}Z`;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(max * t));
  const labelIndexes = [
    ...new Set([0, Math.floor((data.length - 1) / 2), data.length - 1]),
  ];

  const hovered = active === null ? null : data[active];
  const summary =
    first && last
      ? `Clicks per day, ${formatDay(first.date)} to ${formatDay(last.date)}`
      : "Clicks per day";

  return (
    <div ref={ref} className="relative w-full min-w-0">
      <svg
        role="img"
        aria-label={summary}
        viewBox={`0 0 ${width} ${HEIGHT}`}
        className="block h-auto w-full"
        onMouseLeave={() => setActive(null)}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={PAD.left}
              x2={width - PAD.right}
              y1={y(t)}
              y2={y(t)}
              className="stroke-ink/[0.07]"
              strokeWidth={1}
            />
            <text
              x={PAD.left - 10}
              y={y(t)}
              dy="0.32em"
              textAnchor="end"
              className="fill-ink-3 font-mono text-[11px] tabular-nums"
            >
              {formatNumber(t)}
            </text>
          </g>
        ))}

        {labelIndexes.map((i) => (
          <text
            key={i}
            x={x(i)}
            y={HEIGHT - 8}
            textAnchor={
              i === 0 ? "start" : i === data.length - 1 ? "end" : "middle"
            }
            className="fill-ink-3 font-mono text-[11px]"
          >
            {data[i] ? formatDay(data[i].date) : ""}
          </text>
        ))}

        <path d={area} className="fill-ember/10" />
        <path
          d={line}
          fill="none"
          className="stroke-ember"
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {hovered && active !== null && (
          <g pointerEvents="none">
            <line
              x1={x(active)}
              x2={x(active)}
              y1={PAD.top}
              y2={PAD.top + innerH}
              className="stroke-ink/25"
              strokeWidth={1}
            />
            <circle
              cx={x(active)}
              cy={y(hovered.clicks)}
              r={4.5}
              className="fill-ember stroke-card"
              strokeWidth={2}
            />
          </g>
        )}

        {data.map((d, i) => (
          <rect
            key={d.date}
            data-testid="chart-hit"
            x={x(i) - Math.max(step, 8) / 2}
            y={PAD.top}
            width={Math.max(step, 8)}
            height={innerH}
            fill="transparent"
            onMouseEnter={() => setActive(i)}
          />
        ))}
      </svg>

      {hovered && active !== null && (
        <div
          role="tooltip"
          className="pointer-events-none absolute top-0 rounded-lg border border-line bg-card px-3 py-2 text-xs shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
          style={{
            left: Math.min(Math.max(x(active) - 56, 0), width - 112),
          }}
        >
          <div className="text-ink-3">{formatDay(hovered.date)}</div>
          <div className="font-medium text-ink tabular-nums">
            {formatNumber(hovered.clicks)}{" "}
            {hovered.clicks === 1 ? "click" : "clicks"}
          </div>
        </div>
      )}

      <table className="sr-only">
        <caption>{summary}</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Clicks</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.date}>
              <td>{formatDay(d.date)}</td>
              <td>{d.clicks}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
