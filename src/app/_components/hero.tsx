"use client";

import Link from "next/link";

import { ShortenForm } from "~/app/dashboard/_components/shorten-form";
import { rememberGuestLink } from "~/lib/guest-links";
import { api } from "~/trpc/react";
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

const promptLink =
  "font-medium text-ember underline decoration-ember/30 underline-offset-4 transition-colors duration-150 hover:text-ember-deep hover:decoration-ember-deep";

/** Shown under a guest's new link: the short link works, tracking needs an account. */
export function TrackPrompt() {
  return (
    <p className="text-sm leading-6 text-ink-2">
      Want to see who clicks it?{" "}
      <Link href="/signup" className={promptLink}>
        Create an account
      </Link>{" "}
      or{" "}
      <Link href="/login" className={promptLink}>
        sign in
      </Link>{" "}
      and this link moves into your dashboard with its clicks
    </p>
  );
}

export function GuestShorten({ origin }: { origin: string }) {
  const create = api.link.createGuest.useMutation();
  return (
    <div className="flex flex-col gap-3">
      <ShortenForm
        origin={origin}
        allowAlias={false}
        resultNote={<TrackPrompt />}
        onCreate={async ({ url }) => {
          try {
            const link = await create.mutateAsync({ url });
            rememberGuestLink(link.claimToken);
            return { ok: true, slug: link.slug };
          } catch (e) {
            return {
              ok: false,
              error:
                e instanceof Error ? e.message : "Could not shorten that link",
            };
          }
        }}
      />
      {!create.data && (
        <p className="text-sm text-ink-3">
          No account needed. Sign in to pick your own alias and track clicks
        </p>
      )}
    </div>
  );
}
