"use client";

import { ArrowUpRight, Link2 } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";

import { shortUrl } from "~/lib/short-url";
import { CopyButton, ShortLink } from "./short-link";

export type CreateResult =
  { ok: true; slug: string } | { ok: false; error: string };

type Props = {
  origin: string;
  defaultUrl?: string;
  /** Custom aliases are for signed-in users. */
  allowAlias?: boolean;
  /** Shown under the new short link, e.g. an invitation to track it. */
  resultNote?: ReactNode;
  onCreate: (input: { url: string; alias?: string }) => Promise<CreateResult>;
};

export function ShortenForm({
  origin,
  defaultUrl,
  allowAlias = true,
  resultNote,
  onCreate,
}: Props) {
  const [url, setUrl] = useState(defaultUrl ?? "");
  const [alias, setAlias] = useState("");
  const [showAlias, setShowAlias] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<{ slug: string; url: string } | null>(
    null,
  );

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const trimmedAlias = alias.trim();
    const result = await onCreate(
      showAlias && trimmedAlias ? { url, alias: trimmedAlias } : { url },
    );
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setCreated({ slug: result.slug, url });
    setUrl("");
    setAlias("");
  }

  const host = origin.replace(/^https?:\/\//, "");

  return (
    <div className="flex flex-col gap-3">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="flex flex-col gap-2 sm:flex-row">
          <label htmlFor="long-url" className="sr-only">
            Long link
          </label>
          <div className="relative flex-1">
            <Link2
              size={18}
              strokeWidth={1.5}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-3"
              aria-hidden
            />
            <input
              id="long-url"
              name="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste a long link"
              autoComplete="off"
              spellCheck={false}
              required
              className="h-12 w-full rounded-lg border border-line-strong bg-card pr-3 pl-10 text-[15px] text-ink transition-colors duration-150 ease-out-soft outline-none placeholder:text-ink-3 focus:border-ink"
            />
          </div>
          <button
            type="submit"
            disabled={pending}
            className="h-12 rounded-lg bg-ember px-6 text-sm font-medium text-white transition-[background-color,transform] duration-150 ease-out-soft hover:bg-ember-deep active:scale-[0.98] disabled:cursor-wait disabled:opacity-70"
          >
            {pending ? "Shortening" : "Shorten"}
          </button>
        </div>

        {showAlias ? (
          <div className="flex items-center gap-2">
            <label htmlFor="alias" className="sr-only">
              Custom alias
            </label>
            <span className="font-mono text-sm text-ink-3">{host}/</span>
            <input
              id="alias"
              value={alias}
              onChange={(e) => setAlias(e.target.value)}
              placeholder="your-alias"
              autoComplete="off"
              spellCheck={false}
              className="h-9 w-48 rounded-md border border-line-strong bg-card px-2 font-mono text-sm text-ink outline-none placeholder:text-ink-3 focus:border-ink"
            />
          </div>
        ) : allowAlias ? (
          <button
            type="button"
            onClick={() => setShowAlias(true)}
            className="self-start text-sm text-ink-2 underline decoration-line-strong underline-offset-4 transition-colors duration-150 hover:text-ink hover:decoration-ink"
          >
            Add custom alias
          </button>
        ) : null}
      </form>

      {error && (
        <p
          role="alert"
          className="rounded-lg bg-bad/5 px-3 py-2 text-sm text-bad"
        >
          {error}
        </p>
      )}

      {created && (
        <>
          <Stub origin={origin} slug={created.slug} longUrl={created.url} />
          {resultNote}
        </>
      )}
    </div>
  );
}

/** The result as a ticket stub: the long link on one side, the short one torn off. */
function Stub({
  origin,
  slug,
  longUrl,
}: {
  origin: string;
  slug: string;
  longUrl: string;
}) {
  const link = shortUrl(origin, slug);
  return (
    <div
      role="status"
      className="flex flex-col overflow-hidden rounded-xl border border-line-strong bg-card sm:flex-row sm:items-stretch"
    >
      <p
        className="min-w-0 truncate px-4 py-3 text-sm text-ink-3 line-through decoration-ink-3/40 sm:flex-1"
        title={longUrl}
      >
        {longUrl}
      </p>
      <div className="flex items-center justify-between gap-2 border-t border-dashed border-line-strong bg-ember-wash/60 py-2 pr-2 pl-4 sm:border-t-0 sm:border-l">
        <ShortLink origin={origin} slug={slug} />
        <div className="flex items-center">
          <CopyButton text={link} />
          <a
            href={link}
            target="_blank"
            rel="noreferrer"
            aria-label="Open short link"
            className="inline-flex size-8 items-center justify-center rounded-md text-ink-3 transition-colors duration-150 ease-out-soft hover:bg-raised hover:text-ink"
          >
            <ArrowUpRight size={16} strokeWidth={1.5} />
          </a>
        </div>
      </div>
    </div>
  );
}
