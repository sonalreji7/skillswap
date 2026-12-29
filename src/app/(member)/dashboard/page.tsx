import Link from "next/link";
import { redirect } from "next/navigation";
import { requirePageSession } from "@/backend/auth/session";
import { getCurrentUser } from "@/backend/profiles/service";
import { readAvailability } from "@/backend/availability/service";
import { AvailabilityControl } from "@/frontend/components/availability-control";
import { SkillSwapMascot } from "@/frontend/components/brand-mark";

export default async function Dashboard() {
  const { client, user } = await requirePageSession();
  const [current, availability] = await Promise.all([
    getCurrentUser(client, user),
    readAvailability(client, user.id),
  ]);
  if (!current.profile) redirect("/onboarding");

  return (
    <section>
      <div
        className="rounded-3xl border-[3px] border-[#14221d] p-6 sm:p-8"
        style={{ background: "var(--band-green)", color: "var(--band-green-ink)" }}
      >
        <div className="flex flex-wrap items-center gap-3">
          <SkillSwapMascot size={46} className="shrink-0" />
          <p className="rounded-full border-2 border-[#14221d] bg-white px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-[#14221d]">
            Your community hub
          </p>
        </div>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Welcome, {current.profile.displayName}
        </h1>
        <p className="mt-3 max-w-2xl text-base font-semibold leading-7 opacity-90">
          Your next skill starts with a conversation. Share what you know, meet a learning partner, and trade time credits.
        </p>
        <nav aria-label="Quick actions" className="mt-6 flex flex-wrap gap-3">
          <Link href="/bookings" className="pill-button">
            View bookings
          </Link>
          <Link
            href="/wallet"
            className="pill-outline"
            style={{ color: "var(--band-green-ink)" }}
          >
            View wallet
          </Link>
          <Link
            href="/notifications"
            className="pill-outline"
            style={{ color: "var(--band-green-ink)" }}
          >
            View notifications
          </Link>
        </nav>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <article className="ui-card flex flex-col">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-subtle">
            Profile card
          </p>
          <h2 className="mt-2 text-2xl font-bold">Your introduction</h2>
          <p className="mt-3 flex-1 whitespace-pre-wrap font-semibold leading-7 text-muted">
            {current.profile.bio || "Add a short bio to introduce yourself."}
          </p>
          <Link href="/profile" className="secondary-button mt-5 self-start">
            Edit profile
          </Link>
        </article>

        <article
          className="flex flex-col rounded-3xl border-[3px] border-[#14221d] p-6"
          style={{ background: "var(--band-yellow)", color: "var(--band-yellow-ink)" }}
        >
          <p className="font-mono text-xs font-bold uppercase tracking-widest opacity-80">
            Skill matching
          </p>
          <h2 className="mt-2 text-2xl font-bold">Find your next skill</h2>
          <p className="mt-3 flex-1 font-semibold leading-7 opacity-90">
            Pick the skills you can teach and want to learn in your skill deck, then browse teacher cards who match you.
          </p>
          <Link href="/discover" className="pill-button mt-5 self-start">
            Discover members
          </Link>
        </article>
      </div>

      <AvailabilityControl initial={availability} />
    </section>
  );
}
