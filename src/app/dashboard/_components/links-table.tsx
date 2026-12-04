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
      <div className="border-line-strong rounded-xl border border-dashed px-6 py-12 text-center">
        <p className="text-ink text-sm font-medium">No links yet</p>
        <p className="text-ink-3 mt-1 text-sm">
          Shorten one above and its clicks will show up here
        </p>
      </div>
    );
  }

  return (
    <div className="border-line bg-card overflow-hidden rounded-xl border">
      <table className="w-full table-fixed text-sm">
        <thead>
          <tr className="border-line text-ink-3 border-b text-left text-xs">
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
              className="border-line hover:bg-raised/60 h-14 border-b transition-colors duration-150 last:border-b-0"
            >
              <td className="truncate px-4">
                <a
                  href={shortUrl(origin, link.slug)}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:decoration-ember/40 hover:underline hover:underline-offset-4"
                >
                  <ShortLink
                    origin={origin}
                    slug={link.slug}
                    hideHostOnMobile
                  />
                </a>
              </td>
              <td
                className="text-ink-2 hidden truncate px-4 sm:table-cell"
                title={link.url}
              >
                {displayUrl(link.url)}
              </td>
              <td className="text-ink px-4 text-right font-mono tabular-nums">
                {formatNumber(link.clicks)}
              </td>
              <td className="text-ink-3 hidden px-4 md:table-cell">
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
                      className="text-bad hover:bg-bad/5 h-8 rounded-md px-2 text-xs font-medium transition-colors duration-150"
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirming(null)}
                      className="text-ink-2 hover:bg-raised h-8 rounded-md px-2 text-xs transition-colors duration-150"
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
                      className="text-ink-3 ease-out-soft hover:bg-raised hover:text-ink inline-flex size-8 items-center justify-center rounded-md transition-colors duration-150"
                    >
                      <ChartNoAxesColumn size={16} strokeWidth={1.5} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setConfirming(link.id)}
                      aria-label={`Delete ${link.slug}`}
                      title="Delete"
                      className="text-ink-3 ease-out-soft hover:bg-bad/5 hover:text-bad inline-flex size-8 items-center justify-center rounded-md transition-colors duration-150"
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
