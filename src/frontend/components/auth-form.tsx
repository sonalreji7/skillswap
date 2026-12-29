"use client";
import { useState } from "react";
import Link from "next/link";
import type { ApiResponse } from "@/shared/contracts";

type AuthResult = { redirectTo?: string | null };

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" className="mr-2.5 shrink-0">
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.4H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z" />
      <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8l4-3.1z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z" />
    </svg>
  );
}

export function AuthForm({
  mode,
  configured,
  googleEnabled,
}: {
  mode: "login" | "signup";
  configured: boolean;
  googleEnabled: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function google() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      const result: ApiResponse<AuthResult> = await response.json();
      if ("error" in result) setMessage(result.error.message);
      else if (result.data.redirectTo) window.location.assign(result.data.redirectTo);
    } catch {
      setMessage("Could not connect to Google sign-in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="text-center">
      {!configured && (
        <p role="status" className="mb-5 rounded-2xl border-2 border-warning-line bg-warning p-4 text-left text-sm font-semibold text-warning-ink">
          Sign-in is temporarily unavailable. Please try again later.
        </p>
      )}

      <p className="mb-5 rounded-2xl border-2 border-line bg-soft p-4 text-sm font-semibold leading-6 text-muted">
        {mode === "signup"
          ? "Create your SkillSwap account quickly and securely with Google. You'll start with 3 credits once onboarding is complete."
          : "Sign in with your Google account to manage your skills, bookings, and time credits."}
      </p>

      <button
        type="button"
        onClick={google}
        disabled={busy || !configured || !googleEnabled}
        aria-describedby={!googleEnabled ? "google-status" : undefined}
        className="secondary-button min-h-14 w-full text-base"
      >
        <GoogleIcon />
        {busy ? "Connecting to Google…" : "Continue with Google"}
      </button>

      {!googleEnabled && (
        <p id="google-status" className="mt-3 text-xs font-semibold text-muted">
          Google sign-in is being set up and is currently unavailable.
        </p>
      )}

      {message && (
        <p role="status" className="mt-4 rounded-2xl border-2 border-line bg-soft p-3.5 text-left text-sm font-semibold">
          {message}
        </p>
      )}

      <p className="mt-6 text-sm font-semibold text-muted">
        {mode === "signup" ? "Already have an account? " : "New to SkillSwap? "}
        <Link
          href={mode === "signup" ? "/login" : "/signup"}
          className="font-extrabold text-accent-strong underline decoration-2 underline-offset-4 hover:text-accent"
        >
          {mode === "signup" ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </div>
  );
}
