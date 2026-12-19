"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import type { AuthSession, LoginInput, RegisterInput } from "@mintlaunch/shared";
import { ApiRequestError, apiRequest } from "@/lib/api";
import { writeStoredSession } from "@/lib/auth-storage";
import { useOnline } from "@/lib/useOnline";

interface AuthFormProps {
  mode: "login" | "register";
}

/**
 * Shared sign-in / sign-up form.
 *
 * Mandatory UI states (docs/AGENTS.md §6):
 *   Loading  — submit button swaps to a spinner + "Signing in…"
 *   Error    — banner with the API's message; the form is the retry affordance
 *   Offline  — banner driven by `online` listeners with an explicit Retry
 *   Empty    — n/a for a form; the account view implements it (§6 targets
 *              data-driven views)
 */
export default function AuthForm({ mode }: AuthFormProps): ReactNode {
  const router = useRouter();
  const isRegister = mode === "register";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const online = useOnline();

  function handleRetryConnection(): void {
    if (navigator.onLine) {
      setError(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();

    if (!online) {
      setError("You are offline. Reconnect, then try again.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const path = isRegister ? "/auth/register" : "/auth/login";
      const body: RegisterInput | LoginInput = isRegister
        ? { email, password, name: name.trim() || undefined }
        : { email, password };

      const session = await apiRequest<AuthSession>(path, { method: "POST", body });
      writeStoredSession(session);
      router.push("/account");
    } catch (caught) {
      setError(
        caught instanceof ApiRequestError ? caught.message : "Something went wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 outline-none transition focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900";

  return (
    <div className="mx-auto w-full max-w-md px-6 py-16">
      <Link href="/" className="font-mono text-xs text-neutral-500 hover:text-neutral-900">
        ← mintlaunch.app
      </Link>

      <h1 className="mt-8 text-2xl font-semibold tracking-tight text-neutral-950">
        {isRegister ? "Create your account" : "Sign in"}
      </h1>
      <p className="mt-1.5 text-sm text-neutral-500">
        {isRegister
          ? "Register to start launching white-label sites."
          : "Welcome back. Enter your credentials to continue."}
      </p>

      {/* Offline state — explicit Retry, never a dead end (§6.4). */}
      {!online && (
        <div
          role="alert"
          className="mt-6 flex items-start justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3"
        >
          <p className="text-sm text-amber-900">
            You appear to be offline. Check your connection and retry.
          </p>
          <button
            type="button"
            onClick={handleRetryConnection}
            className="shrink-0 rounded-md border border-amber-400 px-2.5 py-1 text-xs font-medium text-amber-900 hover:bg-amber-100"
          >
            Retry
          </button>
        </div>
      )}

      {/* Error state — API message plus a retry path (§6.3). */}
      {error !== null && online && (
        <div
          role="alert"
          className="mt-6 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {isRegister && (
          <div>
            <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-neutral-700">
              Name <span className="text-neutral-400">(optional)</span>
            </label>
            <input
              id="name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={inputClass}
              placeholder="Ada Lovelace"
            />
          </div>
        )}

        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-neutral-700">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={inputClass}
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-neutral-700">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={isRegister ? 8 : 1}
            autoComplete={isRegister ? "new-password" : "current-password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={inputClass}
            placeholder={isRegister ? "At least 8 characters" : "Your password"}
          />
        </div>

        {/* Loading state — the button itself carries the pending indicator (§6.1). */}
        <button
          type="submit"
          disabled={submitting || !online}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-neutral-950 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting && (
            <span
              aria-hidden="true"
              className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white"
            />
          )}
          {submitting
            ? isRegister
              ? "Creating account…"
              : "Signing in…"
            : isRegister
              ? "Create account"
              : "Sign in"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-neutral-500">
        {isRegister ? (
          <>
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-neutral-900 underline">
              Sign in
            </Link>
          </>
        ) : (
          <>
            No account yet?{" "}
            <Link href="/register" className="font-medium text-neutral-900 underline">
              Create one
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
