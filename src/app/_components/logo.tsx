import Link from "next/link";

/** Wordmark with a ticket-stub mark: a short link is the stub you hand out. */
export function Logo() {
  return (
    <Link
      href="/"
      className="text-ink inline-flex items-center gap-2 text-[17px] font-semibold"
    >
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
        <path
          d="M4 3h12a1 1 0 0 1 1 1v4a2 2 0 0 0 0 4v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-4a2 2 0 0 0 0-4V4a1 1 0 0 1 1-1Z"
          className="fill-ember"
        />
        <path
          d="M12 6v8"
          stroke="white"
          strokeWidth="1.5"
          strokeDasharray="1.5 1.5"
        />
      </svg>
      skimurl
    </Link>
  );
}
