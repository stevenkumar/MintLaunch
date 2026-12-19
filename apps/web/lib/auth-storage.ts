/**
 * Browser-side session persistence for the auth flow.
 *
 * localStorage (not cookies): the API authenticates with Bearer tokens and
 * sets no cookies, so there is nothing for HttpOnly to protect here. The
 * access token is short-lived; the refresh token rotates on every use.
 */

import type { AuthSession } from "@mintlaunch/shared";

const STORAGE_KEY = "mintlaunch.auth.v1";

function storageAvailable(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

/** Minimal structural check — never trust anything out of localStorage. */
function isAuthSession(value: unknown): value is AuthSession {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const candidate = value as { accessToken?: unknown; refreshToken?: unknown; user?: unknown };
  return (
    typeof candidate.accessToken === "string" &&
    typeof candidate.refreshToken === "string" &&
    typeof candidate.user === "object" &&
    candidate.user !== null
  );
}

/** Read the stored session, or `null` when absent/corrupt/unavailable. */
export function readStoredSession(): AuthSession | null {
  if (!storageAvailable()) {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) {
      return null;
    }
    const session: unknown = (parsed as { session?: unknown }).session;
    return isAuthSession(session) ? session : null;
  } catch {
    return null;
  }
}

/** Persist a fresh session (register/login/refresh). Swallows storage failures
 *  (private browsing, quota) — the caller still has the session in memory. */
export function writeStoredSession(session: AuthSession): void {
  if (!storageAvailable()) {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ session }));
  } catch {
    // Nothing sensible to do — sign-in still succeeds for this page load.
  }
}

/** Drop the stored session (logout, expired refresh). */
export function clearStoredSession(): void {
  if (!storageAvailable()) {
    return;
  }
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Same as above: best-effort cleanup.
  }
}
