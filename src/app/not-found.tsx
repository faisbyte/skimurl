import Link from "next/link";

import { Logo } from "~/app/_components/logo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex h-16 items-center px-6 sm:px-8">
        <Logo />
      </header>
      <main className="flex flex-1 flex-col items-start justify-center px-6 pb-32 sm:mx-auto sm:w-full sm:max-w-md">
        <p className="font-mono text-sm text-ink-3">404</p>
        <h1 className="mt-2 text-[28px] leading-tight font-medium">
          This link doesn’t go anywhere
        </h1>
        <p className="mt-2 text-ink-2">
          It may have been deleted, or the address was mistyped
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex h-10 items-center rounded-lg bg-ink px-4 text-sm font-medium text-white transition-colors duration-150 ease-out-soft hover:bg-ink/85"
        >
          Shorten a link
        </Link>
      </main>
    </div>
  );
}
