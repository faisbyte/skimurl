"use client";

import { ChartNoAxesColumn, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { formatDay, formatNumber } from "~/lib/format";
import { shortUrl } from "~/lib/short-url";
import { CopyButton, ShortLink } from "./short-link";

export type LinkRow = {
  id: number;
  slug: string;
  url: string;
  clicks: number;
  createdAt: Date;
};

type Props = {
  links: LinkRow[];
  origin: string;
  onDelete: (id: number) => Promise<void> | void;
};

function displayUrl(url: string) {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

export function LinksTable({ links, origin, onDelete }: Props) {
  const [confirming, setConfirming] = useState<number | null>(null);

  if (links.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line-strong px-6 py-12 text-center">
        <p className="text-sm font-medium text-ink">No links yet</p>
        <p className="mt-1 text-sm text-ink-3">
          Shorten one above and its clicks will show up here
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-card">
      <table className="w-full table-fixed text-sm">
        <thead>
          <tr className="border-b border-line text-left text-xs text-ink-3">
            <th
              scope="col"
              className="w-[45%] px-4 py-3 font-normal sm:w-[30%]"
            >
              Short link
            </th>
            <th
              scope="col"
              className="hidden px-4 py-3 font-normal sm:table-cell"
            >
              Destination
            </th>
            <th scope="col" className="w-20 px-4 py-3 text-right font-normal">
              Clicks
            </th>
            <th
              scope="col"
              className="hidden w-24 px-4 py-3 font-normal md:table-cell"
            >
              Created
            </th>
            <th scope="col" className="w-28 px-2 py-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {links.map((link) => (
            <tr
              key={link.id}
              className="h-14 border-b border-line transition-colors duration-150 last:border-b-0 hover:bg-raised/60"
            >
              <td className="truncate px-4">
                <a
                  href={shortUrl(origin, link.slug)}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:underline hover:decoration-ember/40 hover:underline-offset-4"
                >
                  <ShortLink
                    origin={origin}
                    slug={link.slug}
                    hideHostOnMobile
                  />
                </a>
              </td>
              <td
                className="hidden truncate px-4 text-ink-2 sm:table-cell"
                title={link.url}
              >
                {displayUrl(link.url)}
              </td>
              <td className="px-4 text-right font-mono text-ink tabular-nums">
                {formatNumber(link.clicks)}
              </td>
              <td className="hidden px-4 text-ink-3 md:table-cell">
                {formatDay(link.createdAt.toISOString().slice(0, 10))}
              </td>
              <td className="px-2">
                {confirming === link.id ? (
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={async () => {
                        setConfirming(null);
                        await onDelete(link.id);
                      }}
                      aria-label="Confirm delete"
                      className="h-8 rounded-md px-2 text-xs font-medium text-bad transition-colors duration-150 hover:bg-bad/5"
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirming(null)}
                      className="h-8 rounded-md px-2 text-xs text-ink-2 transition-colors duration-150 hover:bg-raised"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-end">
                    <CopyButton text={shortUrl(origin, link.slug)} />
                    <Link
                      href={`/dashboard/links/${link.id}`}
                      aria-label={`Stats for ${link.slug}`}
                      title="Stats"
                      className="inline-flex size-8 items-center justify-center rounded-md text-ink-3 transition-colors duration-150 ease-out-soft hover:bg-raised hover:text-ink"
                    >
                      <ChartNoAxesColumn size={16} strokeWidth={1.5} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setConfirming(link.id)}
                      aria-label={`Delete ${link.slug}`}
                      title="Delete"
                      className="inline-flex size-8 items-center justify-center rounded-md text-ink-3 transition-colors duration-150 ease-out-soft hover:bg-bad/5 hover:text-bad"
                    >
                      <Trash2 size={16} strokeWidth={1.5} />
                    </button>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
