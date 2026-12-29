"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Availability } from "@/shared/availability";
import type { ApiResponse } from "@/shared/contracts";

export function AvailabilityControl({ initial }: { initial: Availability }) {
  const router = useRouter();
  const [current, setCurrent] = useState(initial);
  const [minutes, setMinutes] = useState("30");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [now, setNow] = useState(Date.parse(initial.serverNow));

  useEffect(() => {
    const base = performance.now();
    const server = Date.parse(current.serverNow);
    const tick = () => setNow(server + performance.now() - base);
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [current]);

  const active = Boolean(current.availableUntil && Date.parse(current.availableUntil) > now);

  async function update(duration: number) {
    setBusy(true);
    setMessage("");
    try {
      const r = await fetch("/api/v1/me/availability", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ minutes: duration }),
      });
      const result: ApiResponse<Availability> = await r.json();
      if ("error" in result) {
        setMessage(result.error.message);
        return;
      }
      setCurrent(result.data);
      setMessage(
        duration ? "You are now listed as available to teach." : "Your availability is turned off."
      );
      router.refresh();
    } catch {
      setMessage("Could not update availability. Check your connection and retry.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ui-card mt-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold">Available to teach now</h2>
        <span
          role="status"
          className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 font-mono text-xs font-bold uppercase ${
            active
              ? "border-accent bg-tint text-accent-deep"
              : "border-line bg-soft text-muted"
          }`}
        >
          {active && <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />}
          {active
            ? `Available for ${Math.max(1, Math.ceil((Date.parse(current.availableUntil!) - now) / 60000))} more minutes`
            : "Currently unavailable"}
        </span>
      </div>
      <p className="mt-2 font-semibold leading-6 text-muted">
        Let learners find you when you have time. You still choose which requests to accept.
      </p>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <div>
          <label
            htmlFor="availability-duration"
            className="block text-sm font-extrabold uppercase tracking-wide text-muted"
          >
            Availability duration
          </label>
          <select
            id="availability-duration"
            className="field"
            value={minutes}
            onChange={(e) => setMinutes(e.target.value)}
            disabled={busy}
          >
            {[15, 30, 60].map((n) => (
              <option key={n} value={n}>
                {n} minutes
              </option>
            ))}
          </select>
        </div>
        <button
          className="primary-button"
          type="button"
          disabled={busy}
          onClick={() => void update(Number(minutes))}
        >
          {active ? "Extend availability" : "Make me available"}
        </button>
        {active && (
          <button
            className="secondary-button"
            type="button"
            disabled={busy}
            onClick={() => void update(0)}
          >
            Turn off availability
          </button>
        )}
      </div>
      <p className="mt-3 text-xs font-semibold text-subtle">
        Availability expires automatically. Stay signed in and watch for requests while you are available.
      </p>
      {message && (
        <p role="status" className="mt-4 rounded-2xl border-2 border-line bg-soft p-3 text-sm font-semibold">
          {message}
        </p>
      )}
    </section>
  );
}
