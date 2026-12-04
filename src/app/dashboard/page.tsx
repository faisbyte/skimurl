import { redirect } from "next/navigation";

import { auth } from "~/server/auth";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <main className="p-8">
      <h1 className="text-2xl font-medium">Links</h1>
      <p className="text-ink-2">Signed in as {session.user.name}</p>
    </main>
  );
}
