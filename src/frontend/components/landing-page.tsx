import Link from "next/link";
import { ThemeControl } from "@/frontend/components/theme-control";
import { SkillSwapMascot } from "@/frontend/components/brand-mark";

const featuredSkills = [
  {
    name: "Python basics",
    category: "Programming",
    badge: "POPULAR",
    badgeBg: "#e23f3d",
    badgeInk: "#ffffff",
    glyph: "</>",
    cardBg: "var(--band-blue)",
    cardInk: "var(--band-blue-ink)",
    credits: "1 credit / hr",
    note: "Build small scripts, automate chores, or prep for interviews.",
  },
  {
    name: "Guitar chords",
    category: "Music",
    badge: "NEW!",
    badgeBg: "#f9f18f",
    badgeInk: "#1d1b08",
    glyph: "♪",
    cardBg: "var(--band-yellow)",
    cardInk: "var(--band-yellow-ink)",
    credits: "0.5 credits / 30m",
    note: "Learn your first progressions and strum together live.",
  },
  {
    name: "UI & Figma",
    category: "Creative",
    badge: "EASY",
    badgeBg: "#69a13c",
    badgeInk: "#ffffff",
    glyph: "✦",
    cardBg: "var(--band-lavender)",
    cardInk: "var(--band-lavender-ink)",
    credits: "1 credit / hr",
    note: "Turn rough ideas into crisp layouts and clickable prototypes.",
  },
  {
    name: "Spanish chat",
    category: "Languages",
    badge: "LIVE",
    badgeBg: "#f28a49",
    badgeInk: "#1c1008",
    glyph: "Aa",
    cardBg: "var(--band-orange)",
    cardInk: "var(--band-orange-ink)",
    credits: "0.5 credits / 30m",
    note: "Practice real conversation instead of tapping flash cards alone.",
  },
];

const steps = [
  {
    number: "01",
    title: "Share what you know",
    description: "Pick skills you can teach — from coding and design to music, languages, and baking.",
    bg: "var(--band-green)",
    ink: "var(--band-green-ink)",
    stars: "#f4c0d6",
  },
  {
    number: "02",
    title: "Find a partner",
    description: "Search member cards by wanted skill or who is available to teach right now.",
    bg: "var(--band-orange)",
    ink: "var(--band-orange-ink)",
    stars: "#f9f18f",
  },
  {
    number: "03",
    title: "Meet & trade credits",
    description: "Join via Jitsi or Google Meet. Both confirm after the session and credits transfer once.",
    bg: "var(--band-blue)",
    ink: "var(--band-blue-ink)",
    stars: "#69a13c",
  },
];

const tickerItems = [
  "START WITH 3 CREDITS",
  "TEACH ONE PERSON, LEARN FROM ANOTHER",
  "1 HOUR = 1 CREDIT",
  "JITSI OR GOOGLE MEET",
  "MUTUAL CONFIRMATION",
  "NO SUBSCRIPTIONS",
  "LEARN BY TEACHING",
];

export function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-clip">
      {/* Top sticky pill header */}
      <header
        className="sticky top-0 z-30 border-b-2 border-black/15 px-4 py-3 sm:px-8"
        style={{ background: "var(--band-green)", color: "var(--band-green-ink)" }}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 sm:gap-3">
          <Link
            href="/"
            className="pill-button shrink-0 px-4 text-xs sm:text-sm"
            aria-label="SkillSwap home"
          >
            SkillSwap
          </Link>
          <div className="flex items-center gap-2 sm:ml-auto">
            <ThemeControl />
          </div>
          <nav
            aria-label="Main navigation"
            className="flex w-full items-center justify-end gap-2 sm:w-auto"
          >
            <Link
              href="/login"
              className="pill-outline min-h-10 px-4 text-xs sm:text-sm"
              style={{ color: "var(--band-green-ink)" }}
            >
              Sign in
            </Link>
            <Link href="/signup" className="pill-button min-h-10 px-4 text-xs sm:text-sm">
              Join now
            </Link>
          </nav>
        </div>
      </header>

      <main>
        {/* BAND 1 — Touchy-inspired bold green Hero */}
        <section
          aria-labelledby="hero-title"
          className="relative overflow-x-clip px-4 pb-16 pt-10 sm:px-8 sm:pb-24 sm:pt-16"
          style={{ background: "var(--band-green)", color: "var(--band-green-ink)" }}
        >
          <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="min-w-0">
              <div className="mb-5 flex flex-wrap items-center gap-3">
                <SkillSwapMascot size={56} className="shrink-0" />
                <span
                  className="sticker-badge"
                  style={{
                    background: "var(--sticker-red)",
                    color: "#ffffff",
                    borderColor: "#14221d",
                  }}
                >
                  3 starter credits
                </span>
              </div>
              <h1
                id="hero-title"
                className="font-display text-4xl font-bold uppercase leading-[0.98] tracking-tight sm:text-6xl lg:text-7xl"
              >
                Everyone has something to teach.
              </h1>
              <p className="mt-6 max-w-xl font-mono text-sm font-bold uppercase leading-7 tracking-wide opacity-90 sm:text-base">
                Trade your know-how for a new skill. Teach one person to earn time credits, then learn from anyone in the community.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link href="/signup" className="pill-button min-h-13 px-7 text-sm sm:text-base">
                  Start learning
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    className="h-4 w-4 shrink-0"
                  >
                    <path d="M5 12h14m-6-6 6 6-6 6" />
                  </svg>
                </Link>
                <a
                  href="#how-it-works"
                  className="pill-outline min-h-13 px-6 text-sm sm:text-base"
                  style={{ color: "var(--band-green-ink)" }}
                >
                  How it works
                </a>
              </div>
            </div>

            {/* Playful stacked swap showcase */}
            <aside
              className="relative min-w-0 rounded-3xl border-[3px] p-5 sm:p-7"
              style={{
                background: "var(--band-yellow)",
                color: "var(--band-yellow-ink)",
                borderColor: "#14221d",
                boxShadow: "8px 8px 0 #14221d",
              }}
              aria-label="Examples of skill exchanges"
            >
              <p className="font-mono text-xs font-bold uppercase tracking-widest opacity-80">
                Sample exchange · 1 hr = 1 credit
              </p>
              <div className="mt-5 space-y-3">
                <div
                  className="flex items-center justify-between gap-3 rounded-2xl border-2 px-4 py-4"
                  style={{ background: "var(--band-blue)", color: "var(--band-blue-ink)", borderColor: "#14221d" }}
                >
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-bold uppercase opacity-75">You teach</p>
                    <p className="font-display text-xl font-bold sm:text-2xl">Python basics</p>
                  </div>
                  <span className="shrink-0 rounded-full border-2 border-[#14221d] bg-white px-3 py-1 font-mono text-xs font-bold text-[#14221d]">
                    +1 CR
                  </span>
                </div>
                <div className="flex justify-center">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#14221d] bg-[#14221d] font-mono text-lg font-bold text-[#f9f18f]" aria-label="Exchange for">
                    ↕
                  </span>
                </div>
                <div
                  className="flex items-center justify-between gap-3 rounded-2xl border-2 px-4 py-4"
                  style={{ background: "var(--band-pink)", color: "var(--band-pink-ink)", borderColor: "#14221d" }}
                >
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-bold uppercase opacity-75">You learn</p>
                    <p className="font-display text-xl font-bold sm:text-2xl">Guitar chords</p>
                  </div>
                  <span className="shrink-0 rounded-full border-2 border-[#14221d] bg-white px-3 py-1 font-mono text-xs font-bold text-[#14221d]">
                    -1 CR
                  </span>
                </div>
              </div>
              <p className="mt-4 text-sm font-semibold opacity-85">
                No direct swap required — teach anyone, learn from anyone.
              </p>
            </aside>
          </div>
          <p className="mx-auto mt-14 max-w-6xl text-center font-mono text-xs font-bold uppercase tracking-[0.22em] opacity-85 sm:text-sm">
            Real people · Live sessions · Zero tutoring fees
          </p>
        </section>

        {/* BAND 2 — Touchy-inspired pink Skill Card Carousel/Showcase */}
        <section
          aria-labelledby="skills-showcase-title"
          className="px-4 py-14 sm:px-8 sm:py-24"
          style={{ background: "var(--band-pink)", color: "var(--band-pink-ink)" }}
        >
          <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[auto_1fr] lg:gap-12">
            <p className="vertical-index font-mono text-xs font-bold uppercase tracking-[0.25em] opacity-85 sm:text-sm">
              In our catalogue
            </p>
            <div className="min-w-0">
              <h2
                id="skills-showcase-title"
                className="font-display text-3xl font-bold uppercase tracking-tight sm:text-5xl"
              >
                Pick a skill card. Swap an hour.
              </h2>
              <p className="mt-3 max-w-2xl font-mono text-sm leading-6 opacity-85">
                Every member builds a deck of skills they can teach and want to learn — or adds custom skills to the shared catalogue.
              </p>
              <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {featuredSkills.map((skill) => (
                  <article
                    key={skill.name}
                    className="relative flex min-w-0 flex-col rounded-3xl border-[3px] p-5 transition-transform duration-150 hover:-translate-y-1"
                    style={{
                      background: skill.cardBg,
                      color: skill.cardInk,
                      borderColor: "#14221d",
                    }}
                  >
                    <span
                      className="sticker-badge absolute -right-2 -top-3"
                      style={{
                        background: skill.badgeBg,
                        color: skill.badgeInk,
                        borderColor: "#14221d",
                      }}
                    >
                      {skill.badge}
                    </span>
                    <div
                      className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 font-mono text-2xl font-bold"
                      style={{
                        background: "rgba(255,255,255,0.7)",
                        color: "#14221d",
                        borderColor: "#14221d",
                      }}
                      aria-hidden="true"
                    >
                      {skill.glyph}
                    </div>
                    <p className="mt-5 font-mono text-xs font-bold uppercase tracking-wider opacity-80">
                      {skill.category}
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-bold leading-tight">
                      {skill.name}
                    </h3>
                    <p className="mt-2 flex-1 text-sm font-semibold leading-6 opacity-90">
                      {skill.note}
                    </p>
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                      <span
                        className="inline-flex rounded-full border-2 px-3 py-1 font-mono text-xs font-bold uppercase"
                        style={{ borderColor: "#14221d" }}
                      >
                        {skill.credits}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* BAND 3 — Touchy-inspired powder blue Manifesto */}
        <section
          aria-labelledby="manifesto-title"
          className="px-4 py-16 sm:px-8 sm:py-28"
          style={{ background: "var(--band-blue)", color: "var(--band-blue-ink)" }}
        >
          <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[auto_1fr] lg:gap-14">
            <p className="vertical-index font-mono text-xs font-bold uppercase tracking-[0.25em] opacity-85 sm:text-sm">
              In our minds
            </p>
            <div className="min-w-0">
              <h2 id="manifesto-title" className="sr-only">
                Why SkillSwap exists
              </h2>
              <p
                className="font-mono text-2xl font-bold uppercase leading-[1.45] tracking-tight sm:text-4xl lg:text-[2.65rem]"
                style={{ color: "var(--band-blue-accent)" }}
              >
                Learning shouldn&apos;t feel{" "}
                <span className="marker-underline">expensive</span> or lonely. We believe knowledge
                sticks best through <span className="marker-underline marker-underline-alt">teaching</span>,
                real <span className="marker-underline">accountability</span>, and scheduled time
                with a <span className="marker-underline marker-underline-alt">community</span> that
                grows together.
              </p>
              <p className="mt-8 max-w-2xl text-base font-semibold leading-7 opacity-90 sm:text-lg">
                Free videos give you information, not a partner. SkillSwap pairs affordable time credits with booked 1-to-1 sessions, escrow-style reservations, and mutual completion.
              </p>
            </div>
          </div>
        </section>

        {/* BAND 4 — Touchy-inspired butter yellow How It Works */}
        <section
          id="how-it-works"
          aria-labelledby="steps-title"
          className="px-4 py-14 sm:px-8 sm:py-24"
          style={{ background: "var(--band-yellow)", color: "var(--band-yellow-ink)" }}
        >
          <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[auto_1fr] lg:gap-12">
            <p className="vertical-index font-mono text-xs font-bold uppercase tracking-[0.25em] opacity-85 sm:text-sm">
              In our world
            </p>
            <div className="min-w-0">
              <h2
                id="steps-title"
                className="font-display text-3xl font-bold uppercase tracking-tight sm:text-5xl"
              >
                How every swap works.
              </h2>
              <div className="mt-10 grid gap-6 md:grid-cols-3">
                {steps.map((step) => (
                  <article
                    key={step.number}
                    className="flex min-w-0 flex-col rounded-3xl border-[3px] p-6"
                    style={{
                      background: step.bg,
                      color: step.ink,
                      borderColor: "#14221d",
                    }}
                  >
                    <p
                      className="text-xl tracking-widest"
                      style={{ color: step.stars }}
                      aria-hidden="true"
                    >
                      ★★★★★
                    </p>
                    <p className="mt-4 font-mono text-xs font-bold uppercase tracking-widest underline underline-offset-4">
                      STEP {step.number}
                    </p>
                    <h3 className="mt-3 font-display text-2xl font-bold leading-tight">
                      {step.title}
                    </h3>
                    <p className="mt-3 font-mono text-sm leading-6 opacity-95">
                      {step.description}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Continuous Marquee Ticker Strip */}
        <div
          className="marquee-wrap overflow-hidden border-y-[3px] border-[#14221d] py-3"
          style={{ background: "var(--ticker-bg)", color: "var(--ticker-ink)" }}
          aria-hidden="true"
        >
          <div className="marquee-track font-mono text-xs font-bold uppercase tracking-[0.2em] sm:text-sm">
            {[...tickerItems, ...tickerItems].map((item, idx) => (
              <span key={idx} className="inline-flex items-center gap-6 px-6">
                <span>{item}</span>
                <span>✦</span>
              </span>
            ))}
          </div>
        </div>
      </main>

      {/* BAND 5 — Touchy-inspired warm orange Footer */}
      <footer
        className="px-4 pb-10 pt-14 sm:px-8 sm:pt-20"
        style={{ background: "var(--band-orange)", color: "var(--band-orange-ink)" }}
      >
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-8 sm:grid-cols-3">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.3em]">Credits</p>
              <p className="mt-3 text-sm font-semibold leading-6 opacity-90">
                Start with 3 credits once onboarded. Earn by teaching, spend by learning. No cash purchases or withdrawals.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.3em]">Sessions</p>
              <p className="mt-3 text-sm font-semibold leading-6 opacity-90">
                30, 60, or 90-minute bookings, plus Start now quick calls. Meet on embedded Jitsi or a teacher-saved Google Meet link.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.3em]">Trust</p>
              <p className="mt-3 text-sm font-semibold leading-6 opacity-90">
                Credits stay reserved until both participants confirm after the scheduled end. Completed sessions unlock immutable reviews.
              </p>
            </div>
          </div>

          <div className="my-12 flex items-center justify-center gap-4 text-center">
            <SkillSwapMascot size={52} className="hidden shrink-0 sm:block" />
            <p className="font-display text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
              SkillSwap
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t-2 border-black/20 pt-6">
            <Link href="/login" className="pill-outline" style={{ color: "var(--band-orange-ink)" }}>
              Member login
            </Link>
            <p className="font-mono text-xs font-bold uppercase tracking-widest opacity-85">
              Learn by sharing your skills
            </p>
            <Link href="/signup" className="pill-button">
              Create account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
