import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requirePageSession } from "@/backend/auth/session";
import { selectedSkills, selections } from "@/backend/skills/service";
import { userIdSchema, catalogueQuerySchema } from "@/shared/validation";
import { HttpError } from "@/backend/http";
import { receivedFeedback, reputations } from "@/backend/feedback/service";
import { ReputationLabel } from "@/frontend/components/reputation";
import {
  categoryVisual,
  memberAvatarColor,
  memberInitials,
} from "@/frontend/components/skill-card-meta";

export default async function MemberProfile({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { client, user } = await requirePageSession();
  const { id } = await params;
  if (!userIdSchema.safeParse(id).success) notFound();
  if (id === user.id) redirect("/profile");
  const { data: profile, error } = await client
    .from("profiles")
    .select("display_name,bio,college")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new HttpError(503, "DATABASE_UNAVAILABLE", "Profile storage is temporarily unavailable.");
  if (!profile) notFound();
  const query = catalogueQuerySchema.safeParse(await searchParams);
  if (!query.success)
    return (
      <section>
        <p>Invalid feedback page link.</p>
        <Link href={`/people/${id}`} className="secondary-button mt-3 inline-flex">
          Start again
        </Link>
      </section>
    );
  let scores, reviews;
  try {
    [scores, reviews] = await Promise.all([
      reputations(client, [id]),
      receivedFeedback(client, id, query.data),
    ]);
  } catch (e) {
    if (e instanceof HttpError && e.status === 400)
      return (
        <section>
          <p>Invalid feedback page link.</p>
          <Link href={`/people/${id}`} className="secondary-button mt-3 inline-flex">
            Start again
          </Link>
        </section>
      );
    throw e;
  }
  const reviewerIds = [...new Set(reviews.items.map((item) => item.reviewerId))];
  const reviewers = reviewerIds.length
    ? await client.from("profiles").select("id,display_name").in("id", reviewerIds)
    : { data: [], error: null };
  if (reviewers.error)
    throw new HttpError(503, "DATABASE_UNAVAILABLE", "Reviewer names are unavailable.");
  const own = await selections(client, id);
  const offered = await selectedSkills(client, own.offeredSkillIds);
  const avatar = memberAvatarColor(id);

  return (
    <section className="mx-auto max-w-2xl">
      <Link className="secondary-button" href="/discover">
        Back to discovery
      </Link>

      <div className="ui-card mt-5">
        <div className="flex flex-wrap items-start gap-4">
          <div
            aria-hidden="true"
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl border-[3px] border-[#14221d] font-display text-2xl font-bold"
            style={{ background: avatar.bg, color: avatar.ink }}
          >
            {memberInitials(profile.display_name)}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="break-words text-3xl font-bold">{profile.display_name}</h1>
            {profile.college && (
              <p className="mt-1 break-words font-mono text-xs font-bold uppercase tracking-wider text-subtle">
                {profile.college}
              </p>
            )}
            <ReputationLabel value={scores.get(id) ?? { averageRating: null, ratingCount: 0 }} />
          </div>
        </div>
        <p className="mt-5 break-words whitespace-pre-wrap font-semibold leading-7 text-muted">
          {profile.bio || "This member has not added a bio yet."}
        </p>

        <h2 className="mt-7 text-xl font-bold">Can teach</h2>
        {offered.length ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {offered.map((skill) => {
              const vis = categoryVisual(skill.category);
              return (
                <li
                  key={skill.id}
                  className="rounded-full border-2 px-4 py-1.5 font-mono text-xs font-bold"
                  style={{ background: vis.bg, color: vis.ink, borderColor: vis.border }}
                >
                  <span className="mr-1.5" aria-hidden="true">{vis.glyph}</span>
                  {skill.name}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-3 font-semibold text-muted">No offered skills selected yet.</p>
        )}
        {offered.length > 0 && (
          <Link href={`/people/${id}/request`} className="primary-button mt-6 inline-flex">
            Request a session
          </Link>
        )}
      </div>

      <h2 className="mt-8 text-xl font-bold">Session feedback</h2>
      {reviews.items.length ? (
        <ul className="mt-4 space-y-4">
          {reviews.items.map((review) => (
            <li key={review.id} className="ui-card !p-5">
              <p className="font-bold">
                {review.rating} / 5 stars ·{" "}
                {reviewers.data?.find((p) => p.id === review.reviewerId)?.display_name ?? "Member"}
              </p>
              {review.comment && (
                <p className="mt-2 break-words whitespace-pre-wrap font-semibold text-muted">
                  {review.comment}
                </p>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="ui-card mt-4 font-semibold text-muted">No feedback on this page yet.</p>
      )}
      {reviews.nextCursor && (
        <Link
          className="secondary-button mt-5 inline-flex"
          href={`/people/${id}?cursor=${encodeURIComponent(reviews.nextCursor)}&limit=${query.data.limit}`}
        >
          More feedback
        </Link>
      )}
    </section>
  );
}
