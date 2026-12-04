"use client";

import { useState, type FormEvent } from "react";

import { credentialsSchema, type Credentials } from "~/lib/credentials";

type Props = {
  mode: "login" | "signup";
  /** Resolves to an error message to show, or null on success. */
  onSubmit: (values: Credentials) => Promise<string | null>;
};

const COPY = {
  login: {
    idle: "Sign in",
    busy: "Signing in",
    autocomplete: "current-password",
  },
  signup: {
    idle: "Create account",
    busy: "Creating account",
    autocomplete: "new-password",
  },
} as const;

export function AuthForm({ mode, onSubmit }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const copy = COPY[mode];

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const values = {
      username: textField(form, "username"),
      password: textField(form, "password"),
    };

    if (mode === "signup") {
      const parsed = credentialsSchema.safeParse(values);
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message ?? "Check your details");
        return;
      }
    }

    setError(null);
    setPending(true);
    try {
      setError(await onSubmit(values));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <Field
        label="Username"
        name="username"
        autoComplete="username"
        hint={
          mode === "signup" ? "3 to 24 letters, numbers, . - or _" : undefined
        }
      />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete={copy.autocomplete}
        hint={mode === "signup" ? "At least 8 characters" : undefined}
      />

      {error && (
        <p
          role="alert"
          className="rounded-lg bg-bad/5 px-3 py-2 text-sm text-bad"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-2 h-11 rounded-lg bg-ink px-5 text-sm font-medium text-white transition-[background-color,transform] duration-150 ease-out-soft hover:bg-ink/85 active:scale-[0.98] disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? copy.busy : copy.idle}
      </button>
    </form>
  );
}

function textField(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
}

function Field({
  label,
  name,
  type = "text",
  autoComplete,
  hint,
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete: string;
  hint?: string;
}) {
  const hintId = hint ? `${name}-hint` : undefined;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={name} className="text-sm font-medium text-ink">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        aria-describedby={hintId}
        required
        className="h-11 rounded-lg border border-line-strong bg-card px-3 text-[15px] text-ink transition-colors duration-150 ease-out-soft outline-none placeholder:text-ink-3 focus:border-ink"
      />
      {hint && (
        <p id={hintId} className="text-xs text-ink-3">
          {hint}
        </p>
      )}
    </div>
  );
}
