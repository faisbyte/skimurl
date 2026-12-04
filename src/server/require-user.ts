import "server-only";

import { redirect } from "next/navigation";

import { auth } from "~/server/auth";

/**
 * Layouts and pages render in parallel, so a layout's redirect does not stop a
 * page's queries from running. Every protected page calls this first.
 */
export async function requireUser() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return session.user;
}
