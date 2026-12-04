"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";

/** The signature: host muted, code in ember, always in mono. */
export function ShortLink({
  origin,
  slug,
  className = "text-sm",
  hideHostOnMobile = false,
}: {
  origin: string;
  slug: string;
  className?: string;
  hideHostOnMobile?: boolean;
}) {
  const host = origin.replace(/^https?:\/\//, "").replace(/\/+$/, "");
  return (
    <span
      data-short-link
      className={`font-mono whitespace-nowrap ${className}`}
    >
      <span
        className={
          hideHostOnMobile ? "hidden text-ink-3 sm:inline" : "text-ink-3"
        }
      >
        {host}
      </span>
      <span className="text-ink-3">/</span>
      <span className="text-ember">{slug}</span>
    </span>
  );
}

export function CopyButton({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <button
      type="button"
      aria-label={copied ? "Copied" : "Copy short link"}
      title={copied ? "Copied" : "Copy"}
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
      }}
      className={`inline-flex size-8 items-center justify-center rounded-md text-ink-3 transition-colors duration-150 ease-out-soft hover:bg-raised hover:text-ink ${className}`}
    >
      {copied ? (
        <Check size={16} strokeWidth={1.5} className="text-good" />
      ) : (
        <Copy size={16} strokeWidth={1.5} />
      )}
    </button>
  );
}
