import { LogOut } from "lucide-react";
import { redirect } from "next/navigation";

import { Logo } from "~/app/_components/logo";
import { auth, signOut } from "~/server/auth";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-card">
        <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between px-6 sm:px-8">
          <Logo />
          <div className="flex items-center gap-4">
            <span className="font-mono text-sm text-ink-2">
              {session.user.name}
            </span>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/" });
              }}
            >
              <button
                type="submit"
                className="inline-flex h-8 items-center gap-2 rounded-md px-2 text-sm text-ink-2 transition-colors duration-150 ease-out-soft hover:bg-raised hover:text-ink"
              >
                <LogOut size={16} strokeWidth={1.5} aria-hidden />
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1200px] px-6 pt-10 pb-24 sm:px-8">
        {children}
      </main>
    </div>
  );
}
