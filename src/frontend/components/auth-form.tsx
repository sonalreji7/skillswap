"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { ApiResponse } from "@/shared/contracts";

type AuthResult = { redirectTo?: string | null; verificationRequired?: boolean };

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="mr-2 shrink-0">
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
  emailSignupEnabled = true,
}: {
  mode: "login" | "signup";
  configured: boolean;
  googleEnabled: boolean;
  emailSignupEnabled?: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [confirmationSent, setConfirmationSent] = useState(false);
  const [resendEmail, setResendEmail] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setErrors({});
    const form = new FormData(event.currentTarget);
    try {
      if (mode === "signup" && form.get("password") !== form.get("confirmPassword")) {
        setErrors({ confirmPassword: ["Passwords must match."] });
        return;
      }
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
      });
      const result: ApiResponse<AuthResult> = await response.json();
      if ("error" in result) {
        setMessage(result.error.message);
        setErrors(result.error.fieldErrors ?? {});
        if (result.error.code === "EMAIL_UNVERIFIED") setResendEmail(String(form.get("email")));
        return;
      }
      if (result.data.verificationRequired) {
        setResendEmail(String(form.get("email")));
        setConfirmationSent(true);
        setMessage("Check your email for a confirmation link, then return here to sign in. Check your spam folder too.");
      } else {
        router.replace(result.data.redirectTo ?? "/dashboard");
        router.refresh();
      }
    } catch {
      setMessage("Could not connect. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/auth/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resendEmail }),
      });
      const result: ApiResponse<{ message: string }> = await response.json();
      setMessage("error" in result ? result.error.message : result.data.message);
    } catch {
      setMessage("Could not connect. Please try again.");
    } finally {
      setBusy(false);
    }
  }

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
    <div>
      {!configured && (
        <p role="status" className="mb-5 rounded-2xl border-2 border-warning-line bg-warning p-4 text-sm font-semibold text-warning-ink">
          Sign-in is temporarily unavailable. Please try again later.
        </p>
      )}
      {mode === "signup" && !emailSignupEnabled ? (
        <p className="mb-5 rounded-2xl border-2 border-line bg-soft p-4 text-center text-sm font-semibold leading-6 text-muted">
          Join with Google to start teaching and learning. Email signup is currently unavailable.
        </p>
      ) : (
        <form onSubmit={submit} className="space-y-4" aria-busy={busy}>
          <div>
            <label htmlFor="email" className="block text-sm font-extrabold uppercase tracking-wide text-muted">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              maxLength={254}
              autoComplete="email"
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "email-error" : undefined}
              className="field"
            />
            {errors.email && <p id="email-error" className="field-error">{errors.email.join(" ")}</p>}
          </div>
          <div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="password" className="block text-sm font-extrabold uppercase tracking-wide text-muted">
                Password
              </label>
              {mode === "login" && (
                <Link
                  href="/forgot-password"
                  className="font-mono text-xs font-bold uppercase tracking-wide text-sky hover:underline"
                >
                  Forgot password?
                </Link>
              )}
            </div>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={mode === "signup" ? 8 : undefined}
              maxLength={128}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              placeholder={mode === "signup" ? "At least 8 characters" : "Enter your password"}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={mode === "signup" ? "password-hint password-error" : "password-error"}
              className="field"
            />
            {mode === "signup" && (
              <p id="password-hint" className="mt-1.5 text-xs font-semibold text-subtle">
                At least 8 characters. Use a unique password.
              </p>
            )}
            {errors.password && <p id="password-error" className="field-error">{errors.password.join(" ")}</p>}
          </div>
          {mode === "signup" && (
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-extrabold uppercase tracking-wide text-muted">
                Confirm password
              </label>
              <input
                className="field"
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                maxLength={128}
                autoComplete="new-password"
                placeholder="Re-enter password"
                aria-invalid={Boolean(errors.confirmPassword)}
                aria-describedby="confirmPassword-error"
              />
              {errors.confirmPassword && (
                <p id="confirmPassword-error" className="field-error">{errors.confirmPassword.join(" ")}</p>
              )}
            </div>
          )}
          <button
            disabled={busy || !configured || confirmationSent}
            className="primary-button mt-2 w-full uppercase tracking-wider sm:w-full"
          >
            {busy ? "Please wait…" : mode === "signup" ? "Create account" : "Sign in"}
          </button>
        </form>
      )}

      {message && (
        <p role="status" className="mt-4 rounded-2xl border-2 border-line bg-soft p-3.5 text-sm font-semibold">
          {message}
        </p>
      )}

      {resendEmail && (
        <button type="button" onClick={resend} disabled={busy} className="secondary-button mt-3 w-full">
          Resend confirmation
        </button>
      )}

      {!(mode === "signup" && !emailSignupEnabled) && (
        <div className="my-5 flex items-center gap-3" aria-hidden="true">
          <span className="h-0.5 flex-1 bg-line" />
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-subtle">or</span>
          <span className="h-0.5 flex-1 bg-line" />
        </div>
      )}

      <button
        type="button"
        onClick={google}
        disabled={busy || !configured || !googleEnabled}
        aria-describedby={!googleEnabled ? "google-status" : undefined}
        className="secondary-button w-full"
      >
        <GoogleIcon />
        Continue with Google
      </button>
      {!googleEnabled && (
        <p id="google-status" className="mt-2 text-center text-xs font-semibold text-muted">
          Google sign-in is being set up and is currently unavailable.
        </p>
      )}

      <p className="mt-6 text-center text-sm font-semibold text-muted">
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
