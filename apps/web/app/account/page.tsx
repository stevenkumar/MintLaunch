"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import type { AuthUser } from "@mintlaunch/shared";
import { ApiRequestError, apiRequest } from "@/lib/api";
import { clearStoredSession, readStoredSession } from "@/lib/auth-storage";
import { useOnline } from "@/lib/useOnline";

type Phase = "loading" | "ready" | "error" | "empty";

/** Outcome of one account load — a plain data union, no React state. */
type AccountLoad =
  | { kind: "empty" }
  | { kind: "unauthorized" }
  | { kind: "ready"; user: AuthUser }
  | { kind: "failed"; message: string };

/**
 * Read the stored session and call `GET /auth/me`.
 *
 * Deliberately module-level and side-effect-free with respect to React: it
 * never touches component state, so it is safe to invoke from an effect's
 * asynchronous continuation (react-hooks/set-state-in-effect) as well as from
 * event handlers.
 */
async function fetchAccount(): Promise<AccountLoad> {
  const stored = readStoredSession();
  if (stored === null) {
    return { kind: "empty" };
  }

  try {
    const user = await apiRequest<AuthUser>("/auth/me", { accessToken: stored.accessToken });
    return { kind: "ready", user };
  } catch (caught) {
    if (
      caught instanceof ApiRequestError &&
      (caught.status === 401 || caught.code === "UNAUTHORIZED")
    ) {
      // Access token expired — this view does not auto-refresh; send the user
      // back through sign-in rather than looping on errors.
      return { kind: "unauthorized" };
    }
    return { kind: "failed", message: caught instanceof Error ? caught.message : "Something went wrong." };
  }
}

/**
 * The caller's profile — a data-driven view implementing all four mandatory
 * UI states (docs/AGENTS.md §6):
 *   1. Loading  — skeleton while `GET /auth/me` is in flight
 *   2. Empty    — "not signed in" with a Sign-in next action
 *   3. Error    — API failure message + explicit Retry
 *   4. Offline  — `navigator.onLine` store + Retry button
 */
export default function AccountPage(): ReactNode {
  const [phase, setPhase] = useState<Phase>("loading");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [error, setError] = useState<string>("");
  const online = useOnline();

  /** Fold one load result into component state. Called only from async
   *  continuations and event handlers, never synchronously from an effect. */
  const applyResult = useCallback((result: AccountLoad): void => {
    switch (result.kind) {
      case "empty":
        setUser(null);
        setPhase("empty");
        break;
      case "unauthorized":
        clearStoredSession();
        setUser(null);
        setPhase("empty");
        break;
      case "ready":
        setUser(result.user);
        setPhase("ready");
        break;
      case "failed":
        setError(result.message);
        setPhase("error");
        break;
    }
  }, []);

  // Initial load: kick the request off, settle state in the .then continuation.
  useEffect(() => {
    let cancelled = false;
    void fetchAccount().then((result) => {
      if (!cancelled) {
        applyResult(result);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [applyResult]);

  /** Retry path for the Error state — resets to Loading first (§6.3). */
  function handleRetry(): void {
    setPhase("loading");
    setError("");
    void fetchAccount().then(applyResult);
  }

  async function handleSignOut(): Promise<void> {
    const stored = readStoredSession();
    if (stored !== null) {
      try {
        await apiRequest("/auth/logout", {
          method: "POST",
          body: { refreshToken: stored.refreshToken },
        });
      } catch {
        // Best-effort: local sign-out must succeed even if the API is down.
      }
    }
    clearStoredSession();
    setUser(null);
    setPhase("empty");
  }

  const isOffline = !online;

  return (
    <main className="mx-auto w-full max-w-2xl px-6 py-16">
      <Link href="/" className="font-mono text-xs text-neutral-500 hover:text-neutral-900">
        ← mintlaunch.app
      </Link>

      <h1 className="mt-8 text-2xl font-semibold tracking-tight text-neutral-950">Your account</h1>

      {/* Offline banner — always visible while disconnected (§6.4). */}
      {isOffline && (
        <div
          role="alert"
          className="mt-6 flex items-start justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3"
        >
          <p className="text-sm text-amber-900">
            You appear to be offline. Some details may be out of date.
          </p>
          <button
            type="button"
            onClick={() => {
              if (navigator.onLine) {
                handleRetry();
              }
            }}
            className="shrink-0 rounded-md border border-amber-400 px-2.5 py-1 text-xs font-medium text-amber-900 hover:bg-amber-100"
          >
            Retry
          </button>
        </div>
      )}

      {/* 1. Loading — skeleton, never a blank screen (§6.1). */}
      {phase === "loading" && (
        <div
          aria-busy="true"
          className="mt-8 animate-pulse space-y-4"
          aria-label="Loading your account"
        >
          <div className="h-24 rounded-xl bg-neutral-200" />
          <div className="h-4 w-2/3 rounded bg-neutral-200" />
          <div className="h-4 w-1/2 rounded bg-neutral-200" />
        </div>
      )}

      {/* 2. Empty — real copy plus the next action (§6.2). */}
      {phase === "empty" && !isOffline && (
        <div className="mt-8 rounded-xl border border-neutral-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-neutral-600">
            You are not signed in. Sign in to see your profile, sites and launches.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              href="/login"
              className="rounded-lg bg-neutral-950 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-100"
            >
              Create account
            </Link>
          </div>
        </div>
      )}

      {/* 3. Error — message plus an explicit Retry (§6.3). */}
      {phase === "error" && (
        <div role="alert" className="mt-8 rounded-xl border border-red-300 bg-red-50 p-6">
          <p className="text-sm font-medium text-red-900">We could not load your account.</p>
          <p className="mt-1 text-sm text-red-800">{error}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="mt-4 rounded-lg border border-red-400 px-3.5 py-1.5 text-sm font-medium text-red-900 hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      )}

      {/* Ready — the happy path. */}
      {phase === "ready" && user !== null && (
        <div className="mt-8 space-y-6">
          <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wide text-neutral-400">
                  {user.role.replace("_", " ")}
                </p>
                <p className="mt-1 text-lg font-semibold text-neutral-900">
                  {user.name ?? "Unnamed account"}
                </p>
                <p className="text-sm text-neutral-600">{user.email}</p>
              </div>
              <span
                aria-hidden="true"
                className="grid h-10 w-10 place-items-center rounded-full bg-neutral-950 text-sm font-bold text-white"
              >
                {(user.name ?? user.email).charAt(0).toUpperCase()}
              </span>
            </div>

            <dl className="mt-5 grid gap-3 border-t border-neutral-100 pt-4 text-xs text-neutral-500 sm:grid-cols-2">
              <div>
                <dt className="font-mono uppercase tracking-wide text-neutral-400">User ID</dt>
                <dd className="mt-0.5 break-all font-mono text-neutral-700">{user.id}</dd>
              </div>
              <div>
                <dt className="font-mono uppercase tracking-wide text-neutral-400">Member since</dt>
                <dd className="mt-0.5 text-neutral-700">
                  {new Date(user.createdAt).toLocaleString()}
                </dd>
              </div>
            </dl>
          </div>

          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-800 transition hover:bg-neutral-100"
          >
            Sign out
          </button>

          <Link
            href="/dashboard"
            className="inline-block rounded-lg bg-neutral-950 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800"
          >
            Open dashboard
          </Link>
        </div>
      )}
    </main>
  );
}
