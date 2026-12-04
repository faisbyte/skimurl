"use client";

import { Link2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { authPath } from "~/lib/paths";
import { Logo } from "./logo";

export function SiteHeader({ signedIn }: { signedIn: boolean }) {
  return (
    <header className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between px-6 sm:px-8">
      <Logo />
      <nav className="flex items-center gap-2">
        {signedIn ? (
          <Link
            href="/dashboard"
            className="inline-flex h-9 items-center rounded-lg bg-ink px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-ink/85"
          >
            Dashboard
          </Link>
        ) : (
          <>
            <Link
              href="/login"
              className="inline-flex h-9 items-center px-3 text-sm text-ink-2 transition-colors duration-150 hover:text-ink"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="inline-flex h-9 items-center rounded-lg bg-ink px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-ink/85"
            >
              Create account
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}

export function GuestShortenForm({
  onSubmit,
}: {
  onSubmit: (url: string) => void;
}) {
  const [url, setUrl] = useState("");

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = url.trim();
    if (trimmed) onSubmit(trimmed);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="guest-url" className="sr-only">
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
            id="guest-url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste a long link"
            autoComplete="off"
            spellCheck={false}
            className="h-12 w-full rounded-lg border border-line-strong bg-card pr-3 pl-10 text-[15px] text-ink transition-colors duration-150 ease-out-soft outline-none placeholder:text-ink-3 focus:border-ink"
          />
        </div>
        <button
          type="submit"
          className="h-12 rounded-lg bg-ember px-6 text-sm font-medium text-white transition-[background-color,transform] duration-150 ease-out-soft hover:bg-ember-deep active:scale-[0.98]"
        >
          Shorten
        </button>
      </div>
      <p className="text-sm text-ink-3">
        Shortening needs a free account: a username and a password, nothing else
      </p>
    </form>
  );
}

export function GuestShorten() {
  const router = useRouter();
  return (
    <GuestShortenForm
      onSubmit={(url) => router.push(authPath("/signup", url))}
    />
  );
}
