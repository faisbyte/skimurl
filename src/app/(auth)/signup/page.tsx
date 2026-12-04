import { type Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { afterAuthPath, authPath } from "~/lib/paths";
import { auth } from "~/server/auth";
import { SignupClient } from "../_components/login-client";

export const metadata: Metadata = { title: "Create account · skimurl" };

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ url?: string | string[] }>;
}) {
  const { url } = await searchParams;
  const pendingUrl = typeof url === "string" ? url : undefined;
  if ((await auth())?.user) redirect(afterAuthPath(pendingUrl));

  return (
    <>
      <h1 className="text-[28px] leading-tight font-medium">
        Create an account
      </h1>
      <p className="mt-2 mb-8 text-sm text-ink-2">
        A username and a password. Nothing else to confirm
      </p>
      <SignupClient pendingUrl={pendingUrl} />
      <p className="mt-6 text-sm text-ink-2">
        Already have one?{" "}
        <Link
          href={authPath("/login", pendingUrl)}
          className="font-medium text-ember hover:text-ember-deep"
        >
          Sign in
        </Link>
      </p>
    </>
  );
}
