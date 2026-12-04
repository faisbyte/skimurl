import { TRPCError } from "@trpc/server";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { type Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { countryName, formatChange, formatDay } from "~/lib/format";
import { shortUrl } from "~/lib/short-url";
import { getOrigin } from "~/server/origin";
import { requireUser } from "~/server/require-user";
import { api } from "~/trpc/server";
import { BreakdownList } from "../../_components/breakdown-list";
import { ClicksChart } from "../../_components/clicks-chart";
import { parseRange, RangePicker } from "../../_components/range-picker";
import { CopyButton, ShortLink } from "../../_components/short-link";
import { StatCard } from "../../_components/stat-card";

export const metadata: Metadata = { title: "Link stats · skimurl" };

const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

async function loadStats(id: number, days: 7 | 30 | 90) {
  try {
    return await api.link.stats({ id, days });
  } catch (error) {
    if (error instanceof TRPCError && error.code === "NOT_FOUND") notFound();
    throw error;
  }
}

export default async function LinkStatsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireUser();
  const { id } = await params;
  const linkId = Number(id);
  if (!Number.isInteger(linkId)) notFound();

  const days = parseRange((await searchParams).days);
  const [stats, origin] = await Promise.all([
    loadStats(linkId, days),
    getOrigin(),
  ]);
  const { link } = stats;

  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-4">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 self-start text-sm text-ink-2 transition-colors duration-150 hover:text-ink"
        >
          <ArrowLeft size={16} strokeWidth={1.5} aria-hidden />
          All links
        </Link>
        <div className="flex flex-col gap-2">
          <h1 className="flex min-w-0 items-center gap-2 leading-tight font-medium">
            <span className="min-w-0 truncate">
              <ShortLink
                origin={origin}
                slug={link.slug}
                className="text-xl sm:text-[28px]"
              />
            </span>
            <CopyButton text={shortUrl(origin, link.slug)} />
          </h1>
          <a
            href={link.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex max-w-full items-center gap-1 self-start text-sm text-ink-2 transition-colors duration-150 hover:text-ink"
          >
            <span className="truncate">{link.url}</span>
            <ArrowUpRight
              size={14}
              strokeWidth={1.5}
              className="shrink-0"
              aria-hidden
            />
          </a>
          <p className="text-xs text-ink-3">
            Created {formatDay(link.createdAt.toISOString().slice(0, 10))}
          </p>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-medium">Clicks</h2>
          <RangePicker days={days} basePath={`/dashboard/links/${link.id}`} />
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <StatCard
            className="col-span-2 sm:col-span-1"
            label={`Last ${days} days`}
            value={stats.inRange}
            change={formatChange(stats.inRange, stats.previousRange, days)}
          />
          <StatCard
            label={`Previous ${days} days`}
            value={stats.previousRange}
          />
          <StatCard label="All time" value={stats.total} />
        </div>
        <div className="rounded-xl border border-line bg-card px-2 pt-4 pb-2 sm:px-4">
          <ClicksChart data={stats.daily} />
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <BreakdownList
          title="Referrers"
          rows={stats.referrers}
          total={stats.inRange}
        />
        <BreakdownList
          title="Countries"
          rows={stats.countries}
          total={stats.inRange}
          label={countryName}
        />
        <BreakdownList
          title="Devices"
          rows={stats.devices}
          total={stats.inRange}
          label={capitalise}
        />
        <BreakdownList
          title="Browsers"
          rows={stats.browsers}
          total={stats.inRange}
        />
      </section>
    </div>
  );
}
