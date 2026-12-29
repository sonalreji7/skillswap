import Link from "next/link";
import { requirePageSession } from "@/backend/auth/session";
import { HttpError } from "@/backend/http";
import { leaderboard } from "@/backend/feedback/service";
import { catalogueQuerySchema } from "@/shared/validation";
import { ReputationLabel } from "@/frontend/components/reputation";
import { memberAvatarColor, memberInitials } from "@/frontend/components/skill-card-meta";

export default async function CommunityPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { client } = await requirePageSession();
  const parsed = catalogueQuerySchema.safeParse(await searchParams);
  if (!parsed.success)
    return (
      <section>
        <h1 className="text-3xl font-bold">Community reputation</h1>
        <p className="mt-4 font-semibold">Invalid page link.</p>
        <Link href="/community" className="secondary-button mt-4 inline-flex">
          Start again
        </Link>
      </section>
    );
  let result;
  try {
    result = await leaderboard(client, parsed.data);
  } catch (error) {
    if (error instanceof HttpError && error.status === 400)
      return (
        <section>
          <h1 className="text-3xl font-bold">Community reputation</h1>
          <p className="mt-4 font-semibold">Invalid page link.</p>
          <Link href="/community" className="secondary-button mt-4 inline-flex">
            Start again
          </Link>
        </section>
      );
    throw error;
  }

  return (
    <section className="mx-auto max-w-3xl">
      <p className="font-mono text-xs font-bold uppercase tracking-widest text-accent">
        Top teachers
      </p>
      <h1 className="mt-1 text-3xl font-bold sm:text-4xl">Community reputation</h1>
      <p className="mt-3 font-semibold leading-7 text-muted">
        Members qualify after receiving at least 3 reviews from completed sessions. Ranked by average stars, then number of ratings. Reputation is separate from spendable time credits.
      </p>

      {result.items.length ? (
        <ol className="mt-7 space-y-4">
          {result.items.map((item) => {
            const avatar = memberAvatarColor(item.profile.id);
            const isTop = item.rank <= 3;
            return (
              <li
                key={item.profile.id}
                className="ui-card flex flex-wrap items-center gap-4 !p-5"
              >
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-[#14221d] font-mono text-base font-bold"
                  style={
                    isTop
                      ? { background: "var(--band-yellow)", color: "var(--band-yellow-ink)" }
                      : { background: "var(--soft)", color: "var(--ink)" }
                  }
                >
                  #{item.rank}
                </span>
                <div
                  aria-hidden="true"
                  className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-[#14221d] font-display font-bold sm:flex"
                  style={{ background: avatar.bg, color: avatar.ink }}
                >
                  {memberInitials(item.profile.displayName)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-xs font-bold uppercase tracking-wider text-accent-strong">
                    Rank {item.rank}
                  </p>
                  <Link
                    className="mt-1 inline-flex break-words text-xl font-bold hover:text-accent hover:underline underline-offset-4"
                    href={`/people/${item.profile.id}`}
                  >
                    {item.profile.displayName}
                  </Link>
                  <ReputationLabel value={item.profile.reputation} />
                </div>
                <Link className="secondary-button" href={`/people/${item.profile.id}`}>
                  View profile
                </Link>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="ui-card mt-7 font-semibold text-muted">
          No qualifying members on this page yet. Complete sessions and share feedback to build community reputation.
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        {result.nextCursor && (
          <Link
            className="secondary-button inline-flex"
            href={`/community?cursor=${encodeURIComponent(result.nextCursor)}&limit=${parsed.data.limit}`}
          >
            Next page
          </Link>
        )}
        {parsed.data.cursor && (
          <Link className="secondary-button" href="/community">
            Back to first page
          </Link>
        )}
      </div>
    </section>
  );
}
