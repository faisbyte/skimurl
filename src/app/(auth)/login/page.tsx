import { type Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { afterAuthPath, authPath } from "~/lib/paths";
import { auth } from "~/server/auth";
import { LoginClient } from "../_components/login-client";

export const metadata: Metadata = { title: "Sign in · skimurl" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ url?: string | string[] }>;
}) {
  const { url } = await searchParams;
  const pendingUrl = typeof url === "string" ? url : undefined;
  if ((await auth())?.user) redirect(afterAuthPath(pendingUrl));

  return (
    <>
      <h1 className="text-[28px] leading-tight font-medium">Sign in</h1>
      <p className="mt-2 mb-8 text-sm text-ink-2">
        Your links and their clicks are waiting
      </p>
      <LoginClient pendingUrl={pendingUrl} />
      <p className="mt-6 text-sm text-ink-2">
        No account yet?{" "}
        <Link
          href={authPath("/signup", pendingUrl)}
          className="font-medium text-ember hover:text-ember-deep"
        >
          Create one
        </Link>
      </p>
    </>
  );
}
