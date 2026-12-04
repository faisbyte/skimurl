import { type Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "~/server/auth";
import { LoginClient } from "../_components/login-client";

export const metadata: Metadata = { title: "Sign in · skimurl" };

export default async function LoginPage() {
  if ((await auth())?.user) redirect("/dashboard");

  return (
    <>
      <h1 className="text-[28px] leading-tight font-medium">Sign in</h1>
      <p className="mt-2 mb-8 text-sm text-ink-2">
        Your links and their clicks are waiting
      </p>
      <LoginClient />
      <p className="mt-6 text-sm text-ink-2">
        No account yet?{" "}
        <Link
          href="/signup"
          className="font-medium text-ember hover:text-ember-deep"
        >
          Create one
        </Link>
      </p>
    </>
  );
}
