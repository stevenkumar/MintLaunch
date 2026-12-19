/**
 * MintLaunch API envelope — the single shape every HTTP response uses.
 *
 * RULE (docs/AGENTS.md §4):
 *   success -> { success: true,  data, meta }
 *   failure -> { success: false, error: { code, message, details } }
 *
 * This module is deliberately dependency-free (no Express, no Zod, no Prisma)
 * so it can be imported from any workspace, server or browser alike.
 */

/** Non-sensitive response metadata attached to every successful payload. */
export interface ApiMeta {
  /** Correlation id, echoed in logs. */
  requestId?: string;
  /** ISO-8601 timestamp of when the response was produced. */
  timestamp: string;
  [key: string]: unknown;
}

/** The success half of the envelope. */
export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta: ApiMeta;
}

/** One structured problem. `details` on the envelope is always an array of these. */
export interface ApiErrorDetail {
  /** Dotted path of the offending input, e.g. `body.email`. */
  path?: string;
  /** Human-readable, safe to show to an end user. */
  message: string;
  /** Stable machine code, e.g. a Zod issue code. */
  code?: string;
}

/** The machine-readable failure descriptor. Clients branch on `code`. */
export interface ApiError {
  code: string;
  message: string;
  details: ApiErrorDetail[];
}

/** The failure half of the envelope. */
export interface ApiFailure {
  success: false;
  error: ApiError;
}

/** Discriminated union of both halves — narrow on `success`. */
export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

/** Closed set of stable error codes. Never invent a code outside this list. */
export const ERROR_CODES = {
  BAD_REQUEST: "BAD_REQUEST",
  UNAUTHORIZED: "UNAUTHORIZED",
  /** Login rejected — the email/password pair did not match an account. */
  INVALID_CREDENTIALS: "INVALID_CREDENTIALS",
  FORBIDDEN: "FORBIDDEN",
  NOT_FOUND: "NOT_FOUND",
  CONFLICT: "CONFLICT",
  VALIDATION_ERROR: "VALIDATION_ERROR",
  DB_UNAVAILABLE: "DB_UNAVAILABLE",
  SERVICE_UNAVAILABLE: "SERVICE_UNAVAILABLE",
  INTERNAL_ERROR: "INTERNAL_ERROR",
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

/**
 * Build the `meta` block. `timestamp` is always set last so a caller cannot
 * accidentally stamp the response with a stale time.
 */
export function createMeta(extra: Record<string, unknown> = {}): ApiMeta {
  return { ...extra, timestamp: new Date().toISOString() };
}

/** Wrap a payload in the success envelope. */
export function createSuccess<T>(data: T, meta: ApiMeta = createMeta()): ApiSuccess<T> {
  return { success: true, data, meta };
}

/** Wrap a problem in the failure envelope. `details` defaults to `[]`, never `null`. */
export function createFailure(
  code: ErrorCode | string,
  message: string,
  details: ApiErrorDetail[] = [],
): ApiFailure {
  return { success: false, error: { code, message, details } };
}

/** Type guard: is this already a success envelope? */
export function isApiSuccess<T>(value: unknown): value is ApiSuccess<T> {
  return (
    typeof value === "object" &&
    value !== null &&
    (value as { success?: unknown }).success === true
  );
}

/** Type guard: is this already a failure envelope? */
export function isApiFailure(value: unknown): value is ApiFailure {
  return (
    typeof value === "object" &&
    value !== null &&
    (value as { success?: unknown }).success === false
  );
}
