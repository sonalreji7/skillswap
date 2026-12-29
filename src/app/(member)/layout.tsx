import Link from "next/link";
import { requirePageSession } from "@/backend/auth/session";
import { MemberNavigation } from "@/frontend/components/member-navigation";
import { ThemeControl } from "@/frontend/components/theme-control";
import { SkillSwapMascot } from "@/frontend/components/brand-mark";

export const dynamic = "force-dynamic";

export default async function MemberLayout({ children }: { children: React.ReactNode }) {
  const { isAdmin } = await requirePageSession();
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6">
      <a
        href="#main-content"
        className="secondary-button sr-only rounded-2xl bg-surface p-3 font-bold focus:not-sr-only focus:absolute focus:z-30"
      >
        Skip to content
      </a>
      <header className="relative flex flex-wrap items-center gap-2 border-b-2 border-line py-4 sm:gap-3">
        <Link
          href="/dashboard"
          className="inline-flex min-h-11 mr-auto shrink-0 items-center gap-2 rounded-2xl px-2 font-display text-xl font-bold tracking-tight text-accent-strong hover:bg-tint sm:text-2xl"
        >
          <SkillSwapMascot size={30} className="shrink-0" />
          <span>SkillSwap</span>
        </Link>
        <ThemeControl />
        <div className="lg:order-3 lg:w-full">
          <MemberNavigation isAdmin={isAdmin} />
        </div>
      </header>
      <main id="main-content" className="min-w-0 py-6 sm:py-10">
        {children}
      </main>
    </div>
  );
}
