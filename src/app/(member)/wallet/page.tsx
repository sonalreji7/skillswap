import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requirePageSession } from "@/backend/auth/session";
import { getCurrentUser } from "@/backend/profiles/service";
import { wallet, walletPage } from "@/backend/wallet/service";
import { catalogueQuerySchema } from "@/shared/validation";
import { creditsLabel } from "@/shared/credits";
import { formatSessionTime } from "@/shared/time";
import { HttpError } from "@/backend/http";

const querySchema = catalogueQuerySchema.extend({
  kind: z.enum(["transactions", "reservations"]).default("transactions"),
});

export default async function WalletPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { client, user } = await requirePageSession();
  const current = await getCurrentUser(client, user);
  if (!current.profile) redirect("/onboarding");
  const balance = await wallet(client);
  const parsed = querySchema.safeParse(
    Object.fromEntries(
      Object.entries(await searchParams).filter(([, value]) => value !== undefined && value !== "")
    )
  );
  let transactions;
  let holds;
  let cursor;
  let message = "";
  if (!parsed.success) message = "Invalid wallet filter or page. Reset the view to continue.";
  else
    try {
      if (parsed.data.kind === "transactions") {
        const page = await walletPage(client, user.id, "transactions", parsed.data);
        transactions = page.items;
        cursor = page.nextCursor;
      } else {
        const page = await walletPage(client, user.id, "reservations", parsed.data);
        holds = page.items;
        cursor = page.nextCursor;
      }
    } catch (error) {
      if (error instanceof HttpError && error.status === 400) message = error.message;
      else throw error;
    }

  const cards = [
    { name: "Available", units: balance.availableUnits, bg: "var(--band-green)", ink: "var(--band-green-ink)" },
    { name: "Reserved", units: balance.reservedUnits, bg: "var(--band-yellow)", ink: "var(--band-yellow-ink)" },
    { name: "Total", units: balance.settledUnits, bg: "var(--band-blue)", ink: "var(--band-blue-ink)" },
  ];

  return (
    <section>
      <p className="font-mono text-xs font-bold uppercase tracking-widest text-accent">
        Time credit ledger
      </p>
      <h1 className="mt-1 text-3xl font-bold sm:text-4xl">Your wallet</h1>
      <p className="mt-2 font-semibold leading-7 text-muted">
        Verified members receive 3 starter credits once after onboarding. Earn credits by teaching; use them to learn. One credit equals 60 minutes.
      </p>

      <div className="my-7 grid gap-4 sm:grid-cols-3">
        {cards.map((card) => (
          <article
            key={card.name}
            className="rounded-3xl border-[3px] border-[#14221d] p-6"
            style={{ background: card.bg, color: card.ink }}
          >
            <h2 className="font-mono text-xs font-bold uppercase tracking-widest opacity-80">
              {card.name}
            </h2>
            <p
              data-testid={`wallet-${card.name.toLowerCase()}`}
              className="mt-3 font-display text-3xl font-bold"
            >
              {creditsLabel(Number(card.units))}
            </p>
          </article>
        ))}
      </div>

      <p className="rounded-2xl border-2 border-warning-line bg-warning p-4 text-sm font-semibold leading-6 text-warning-ink">
        Reservations reduce available credits without transferring them. Disputed credits stay held indefinitely until both participants agree to complete or cancel. Ending a call transfers nothing.
      </p>

      <nav aria-label="Wallet views" className="my-6 flex flex-wrap gap-3">
        <Link
          href="/wallet"
          className={
            parsed.success && parsed.data.kind === "transactions"
              ? "primary-button"
              : "secondary-button"
          }
        >
          History
        </Link>
        <Link
          href="/wallet?kind=reservations"
          className={
            parsed.success && parsed.data.kind === "reservations"
              ? "primary-button"
              : "secondary-button"
          }
        >
          Active reservations
        </Link>
        <Link href="/bookings" className="secondary-button">
          Your bookings
        </Link>
      </nav>

      {message && (
        <p role="status" className="mb-4 rounded-2xl border-2 border-line bg-soft p-4 font-semibold">
          {message}{" "}
          <Link href="/wallet" className="secondary-button mt-2 sm:ml-2 sm:mt-0">
            Reset wallet
          </Link>
        </p>
      )}

      {transactions && (
        <section>
          <h2 className="text-xl font-bold">Credit history</h2>
          {!transactions.length && (
            <p className="mt-4 font-semibold text-muted">No credit entries yet.</p>
          )}
          <ul className="mt-5 space-y-3">
            {transactions.map((entry) => (
              <li
                key={entry.id}
                className="ui-card flex flex-wrap items-center justify-between gap-3 !p-5"
              >
                <div>
                  <p className="font-bold">
                    {entry.kind === "starter_grant"
                      ? "Starter credits"
                      : entry.deltaUnits > 0
                      ? "Teaching session earned"
                      : "Learning session spent"}
                  </p>
                  <p className="mt-1 font-mono text-xs font-bold text-subtle">
                    {formatSessionTime(entry.createdAt, current.timezone)} · {current.timezone}
                  </p>
                  {entry.bookingId && (
                    <Link
                      className="secondary-button mt-3"
                      href={`/bookings/${entry.bookingId}`}
                    >
                      View booking
                    </Link>
                  )}
                </div>
                <p
                  className={`rounded-full border-2 px-4 py-1.5 font-mono text-sm font-bold ${
                    entry.deltaUnits > 0
                      ? "border-accent bg-tint text-accent-deep"
                      : "border-line bg-soft text-ink"
                  }`}
                >
                  {entry.deltaUnits > 0 ? "+" : ""}
                  {creditsLabel(entry.deltaUnits)}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {holds && (
        <section>
          <h2 className="text-xl font-bold">Active credit reservations</h2>
          {!holds.length && (
            <p className="mt-4 font-semibold text-muted">No credits are currently reserved.</p>
          )}
          <ul className="mt-5 space-y-3">
            {holds.map((hold) => (
              <li key={hold.bookingId} className="ui-card !p-5">
                <p className="font-bold">
                  {creditsLabel(hold.units)} · {hold.bookingState}
                </p>
                {hold.bookingState === "disputed" && (
                  <p className="mt-2 text-sm font-semibold text-warning-ink">
                    Held until both agree; no automatic timeout.
                  </p>
                )}
                <Link
                  href={`/bookings/${hold.bookingId}`}
                  className="secondary-button mt-3"
                >
                  View reserved booking
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {cursor && parsed.success && (
        <Link
          className="secondary-button mt-6"
          href={`/wallet?${new URLSearchParams({
            kind: parsed.data.kind,
            cursor,
            limit: String(parsed.data.limit),
          })}`}
        >
          Next entries
        </Link>
      )}
    </section>
  );
}
