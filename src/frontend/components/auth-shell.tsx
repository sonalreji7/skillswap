import Link from "next/link";
import { ThemeControl } from "@/frontend/components/theme-control";
import { SkillSwapMascot } from "@/frontend/components/brand-mark";

export function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-page">
      <header className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 sm:py-5">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-2xl px-2 font-display text-xl font-bold tracking-tight text-accent-strong hover:bg-tint"
        >
          <SkillSwapMascot size={32} className="shrink-0" />
          <span>SkillSwap</span>
        </Link>
        <ThemeControl />
      </header>
      <main className="mx-auto max-w-md px-4 pb-12 pt-4 sm:pt-10">
        <div className="auth-card">
          <div className="mb-5 flex flex-col items-center text-center">
            <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-3xl border-2 border-line bg-tint">
              <SkillSwapMascot size={46} />
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              {title}
            </h1>
            <p className="mt-2 max-w-xs text-sm font-semibold leading-6 text-muted sm:text-base">
              {description}
            </p>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
