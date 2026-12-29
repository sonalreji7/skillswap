import Link from "next/link";
import Form from "next/form";
import { redirect } from "next/navigation";
import { requirePageSession } from "@/backend/auth/session";
import { selectedSkills, discover, requireOnboarded, selections } from "@/backend/skills/service";
import { discoveryQuerySchema } from "@/shared/validation";
import { HttpError } from "@/backend/http";
import { ReputationLabel } from "@/frontend/components/reputation";
import { LiveRefresh } from "@/frontend/components/live-refresh";
import {
  categoryVisual,
  memberAvatarColor,
  memberInitials,
} from "@/frontend/components/skill-card-meta";

export default async function Discover({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { client, user } = await requirePageSession();
  try {
    await requireOnboarded(client, user.id);
  } catch (error) {
    if (error instanceof HttpError && error.code === "PROFILE_INCOMPLETE") redirect("/onboarding");
    throw error;
  }
  const raw = Object.fromEntries(
    Object.entries(await searchParams).filter(([, value]) => value !== undefined && value !== "")
  );
  const parsed = discoveryQuerySchema.safeParse(raw);
  async function readMatches() {
    if (!parsed.success)
      return { page: undefined, message: "This filter or page link is invalid. Start again below." };
    try {
      return { page: await discover(client, user.id, parsed.data), message: "" };
    } catch (error) {
      if (error instanceof HttpError && error.status === 400)
        return { page: undefined, message: error.message };
      throw error;
    }
  }
  const [wanted, result] = await Promise.all([
    selections(client, user.id).then((own) => selectedSkills(client, own.wantedSkillIds)),
    readMatches(),
  ]);
  const { page, message } = result;

  return (
    <section>
      <LiveRefresh seconds={30} />
      <p className="font-mono text-xs font-bold uppercase tracking-widest text-accent">
        Find a teacher
      </p>
      <h1 className="mt-1 text-3xl font-bold sm:text-4xl">Discover members</h1>
      <p className="mt-2 font-semibold leading-7 text-muted">
        Browse member cards matching the skills you want to learn.
      </p>

      {wanted.length === 0 ? (
        <div
          className="mt-8 rounded-3xl border-[3px] border-[#14221d] p-6 sm:p-8"
          style={{ background: "var(--band-pink)", color: "var(--band-pink-ink)" }}
        >
          <h2 className="text-2xl font-bold">What would you like to learn?</h2>
          <p className="mt-2 font-semibold leading-7 opacity-90">
            Choose wanted skill cards in your profile deck to unlock personalized matches.
          </p>
          <Link href="/profile" className="pill-button mt-5">
            Choose skills
          </Link>
        </div>
      ) : (
        <Form action="/discover" className="ui-card my-7 grid items-end gap-4 sm:flex sm:flex-wrap">
          <div className="min-w-0 sm:min-w-60 sm:flex-1">
            <label htmlFor="skill-filter" className="block text-sm font-extrabold uppercase tracking-wide text-muted">
              Wanted skill
            </label>
            <select
              id="skill-filter"
              name="skillId"
              className="field"
              defaultValue={parsed.success ? parsed.data.skillId ?? "" : ""}
            >
              <option value="">All wanted skills</option>
              {wanted.map((skill) => (
                <option key={skill.id} value={skill.id}>
                  {skill.name}
                </option>
              ))}
            </select>
          </div>
          <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border-2 border-line bg-soft px-4 font-bold">
            <input
              type="checkbox"
              name="availableOnly"
              value="true"
              className="h-5 w-5"
              defaultChecked={parsed.success && parsed.data.availableOnly === true}
            />
            Available now only
          </label>
          <button className="primary-button">Apply filter</button>
        </Form>
      )}

      {message && (
        <p role="status" className="my-6 rounded-2xl border-2 border-line bg-soft p-4 font-semibold">
          {message}{" "}
          <Link className="secondary-button mt-2 sm:ml-2 sm:mt-0" href="/discover">
            Reset discovery
          </Link>
        </p>
      )}

      {wanted.length > 0 && page?.items.length === 0 && (
        <p role="status" className="ui-card font-semibold text-muted">
          No members offer these skills yet. Try another wanted skill or check back soon.
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        {page?.items.map((match) => {
          const avatar = memberAvatarColor(match.profile.id);
          return (
            <article key={match.profile.id} className="ui-card flex min-w-0 flex-col">
              <div className="flex items-start gap-3">
                <div
                  aria-hidden="true"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-[#14221d] font-display text-lg font-bold"
                  style={{ background: avatar.bg, color: avatar.ink }}
                >
                  {memberInitials(match.profile.displayName)}
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="break-words text-xl font-bold leading-tight">
                    {match.profile.displayName}
                  </h2>
                  {match.profile.college && (
                    <p className="mt-0.5 break-words font-mono text-xs font-bold uppercase tracking-wide text-subtle">
                      {match.profile.college}
                    </p>
                  )}
                </div>
              </div>

              {match.availableUntil && (
                <p className="mt-3 inline-flex self-start items-center gap-1.5 rounded-full border-2 border-accent bg-tint px-3 py-1 font-mono text-xs font-bold uppercase text-accent-deep">
                  <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
                  Available to teach now
                </p>
              )}

              <p className="mt-3 flex-1 break-words whitespace-pre-wrap text-sm font-semibold leading-6 text-muted">
                {match.profile.bio || "This member has not added a bio yet."}
              </p>

              <div className="mt-4">
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-subtle">
                  Can help you learn: {match.matchedSkills.map((skill) => skill.name).join(", ")}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5" aria-hidden="true">
                  {match.matchedSkills.map((skill) => {
                    const vis = categoryVisual(skill.category);
                    return (
                      <span
                        key={skill.id}
                        className="rounded-full border-2 px-2.5 py-0.5 font-mono text-xs font-bold"
                        style={{ background: vis.bg, color: vis.ink, borderColor: vis.border }}
                      >
                        {vis.glyph} {skill.name}
                      </span>
                    );
                  })}
                </div>
              </div>

              <ReputationLabel value={match.profile.reputation} />

              <Link
                href={`/people/${match.profile.id}`}
                className="secondary-button mt-4 w-full"
              >
                View {match.profile.displayName}&apos;s profile
              </Link>
            </article>
          );
        })}
      </div>

      {page?.nextCursor && (
        <Link
          className="secondary-button mt-6"
          href={`/discover?${new URLSearchParams({
            cursor: page.nextCursor,
            limit: String(parsed.success ? parsed.data.limit : 20),
            ...(parsed.success && parsed.data.skillId ? { skillId: parsed.data.skillId } : {}),
            ...(parsed.success && parsed.data.availableOnly ? { availableOnly: "true" } : {}),
          })}`}
        >
          Next matches
        </Link>
      )}
    </section>
  );
}
