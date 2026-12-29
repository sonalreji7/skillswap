"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import type { ApiResponse } from "@/shared/contracts";

export function PasswordRecoveryForm({
  reset = false,
  configured = true,
}: {
  reset?: boolean;
  configured?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    setMessage("");
    if (reset && f.get("password") !== f.get("confirmPassword")) {
      setMessage("Passwords must match.");
      return;
    }
    setBusy(true);
    try {
      const r = await fetch(`/api/auth/${reset ? "reset-password" : "forgot-password"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reset ? { password: f.get("password") } : { email: f.get("email") }),
      });
      const result: ApiResponse<{ message: string }> = await r.json();
      setMessage("error" in result ? result.error.message : result.data.message);
      if (reset && "data" in result) setSaved(true);
    } catch {
      setMessage("Could not connect. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <form onSubmit={submit} className="space-y-4" aria-busy={busy}>
        {reset ? (
          <>
            <div>
              <label htmlFor="recovery-password" className="block text-sm font-extrabold uppercase tracking-wide text-muted">
                New password
              </label>
              <input
                id="recovery-password"
                name="password"
                type="password"
                className="field"
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                required
                disabled={busy || saved}
              />
            </div>
            <div>
              <label htmlFor="recovery-confirm" className="block text-sm font-extrabold uppercase tracking-wide text-muted">
                Confirm new password
              </label>
              <input
                id="recovery-confirm"
                name="confirmPassword"
                type="password"
                className="field"
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                required
                disabled={busy || saved}
              />
            </div>
          </>
        ) : (
          <div>
            <label htmlFor="recovery-email" className="block text-sm font-extrabold uppercase tracking-wide text-muted">
              Account email
            </label>
            <input
              id="recovery-email"
              name="email"
              type="email"
              className="field"
              autoComplete="email"
              placeholder="you@example.com"
              maxLength={254}
              required
              disabled={busy || !configured}
            />
          </div>
        )}
        <button className="primary-button w-full uppercase tracking-wider sm:w-full" disabled={busy || saved || !configured}>
          {busy ? "Please wait…" : reset ? "Save new password" : "Send recovery link"}
        </button>
      </form>
      {!configured && (
        <p className="mt-4 rounded-2xl border-2 border-warning-line bg-warning p-3.5 text-sm font-semibold text-warning-ink">
          Email recovery is currently unavailable. Use Google if linked, or contact your administrator.
        </p>
      )}
      {message && (
        <p role="status" className="mt-4 rounded-2xl border-2 border-line bg-soft p-3.5 text-sm font-semibold">
          {message}
        </p>
      )}
      <Link href="/login" className="secondary-button mt-5 w-full">
        Back to sign in
      </Link>
    </>
  );
}
