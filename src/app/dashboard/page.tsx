import { type Metadata } from "next";

import { formatChange } from "~/lib/format";
import { getOrigin } from "~/server/origin";
import { requireUser } from "~/server/require-user";
import { api } from "~/trpc/server";
import { ClicksChart } from "./_components/clicks-chart";
import {
  DashboardClaim,
  DashboardLinks,
  DashboardShorten,
} from "./_components/dashboard-actions";
import { parseRange, RangePicker } from "./_components/range-picker";
import { StatCard } from "./_components/stat-card";

export const metadata: Metadata = { title: "Links · skimurl" };

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireUser();
  const params = await searchParams;
  const days = parseRange(params.days);
  const prefill = typeof params.url === "string" ? params.url : undefined;

  const [overview, links, origin] = await Promise.all([
    api.link.overview({ days }),
    api.link.list(),
    getOrigin(),
  ]);

  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-4">
        <h1 className="text-[28px] leading-tight font-medium">Links</h1>
        <DashboardClaim />
        <div className="rounded-xl border border-line bg-card p-5 sm:p-6">
          <DashboardShorten origin={origin} defaultUrl={prefill} />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-medium">Clicks</h2>
          <RangePicker days={days} basePath="/dashboard" />
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <StatCard
            className="col-span-2 sm:col-span-1"
            label={`Last ${days} days`}
            value={overview.inRange}
            change={formatChange(
              overview.inRange,
              overview.previousRange,
              days,
            )}
          />
          <StatCard label="All time" value={overview.totalClicks} />
          <StatCard label="Links" value={overview.totalLinks} />
        </div>
        <div className="rounded-xl border border-line bg-card px-2 pt-4 pb-2 sm:px-4">
          <ClicksChart data={overview.daily} />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-medium">Your links</h2>
        <DashboardLinks links={links} origin={origin} />
      </section>
    </div>
  );
}
