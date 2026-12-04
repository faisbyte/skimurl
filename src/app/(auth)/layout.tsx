import { Logo } from "~/app/_components/logo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex h-16 items-center px-6 sm:px-8">
        <Logo />
      </header>
      <main className="flex flex-1 items-start justify-center px-6 pt-12 pb-24 sm:pt-20">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
