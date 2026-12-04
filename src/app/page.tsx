import { DashboardShorten } from "~/app/dashboard/_components/dashboard-actions";
import { auth } from "~/server/auth";
import { getOrigin } from "~/server/origin";
import { GuestShorten, SiteHeader } from "./_components/hero";
import { ProductPreview } from "./_components/product-preview";

export default async function Home() {
  const [session, origin] = await Promise.all([auth(), getOrigin()]);
  const signedIn = Boolean(session?.user);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader signedIn={signedIn} />

      <main className="mx-auto grid w-full max-w-[1200px] flex-1 grid-cols-[minmax(0,1fr)] items-center gap-12 px-6 pt-12 pb-20 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16 lg:pt-8">
        <section className="flex flex-col">
          <h1 className="text-[40px] leading-[1.06] font-medium tracking-[-0.02em] sm:text-[56px] sm:tracking-[-0.03em]">
            Short links that tell you who clicked
          </h1>
          <p className="mt-5 max-w-[36rem] text-lg leading-7 text-ink-2">
            Paste a long link, share the short one anywhere, and see every visit
            by day, source, country and device
          </p>
          <div className="mt-10">
            {signedIn ? <DashboardShorten origin={origin} /> : <GuestShorten />}
          </div>
        </section>

        <ProductPreview origin={origin} />
      </main>

      <footer className="mx-auto w-full max-w-[1200px] px-6 py-8 text-xs text-ink-3 sm:px-8">
        skimurl · built with the T3 stack
      </footer>
    </div>
  );
}
