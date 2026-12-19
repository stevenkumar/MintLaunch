/**
 * Envelope-aware fetch client for the MintLaunch API.
 *
 * docs/AGENTS.md §4: every API response is an envelope — this module unwraps
 * it exactly once and throws a typed `ApiRequestError` on failure, so views
 * only ever deal with "data" or "an error" (feeding the four mandatory UI
 * states, docs/AGENTS.md §6).
 */

import { ERROR_CODES, isApiFailure, isApiSuccess, type ApiErrorDetail } from "@mintlaunch/shared";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

/** A failed API call, carrying the envelope's machine-readable `code`. */
export class ApiRequestError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details: ApiErrorDetail[];

  constructor(code: string, message: string, status: number, details: ApiErrorDetail[] = []) {
    super(message);
    this.name = "ApiRequestError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  accessToken?: string;
}

/** Perform a request and return the unwrapped `data`, or throw `ApiRequestError`. */
export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { accept: "application/json" };
  if (options.body !== undefined) {
    headers["content-type"] = "application/json";
  }
  if (options.accessToken !== undefined) {
    headers["authorization"] = `Bearer ${options.accessToken}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}/api/v1${path}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    // fetch rejects on offline/DNS/CORS — the view maps this to Offline/Retry.
    throw new ApiRequestError(ERROR_CODES.SERVICE_UNAVAILABLE, "Could not reach the MintLaunch API.", 0);
  }

  return readEnvelope<T>(response);
}

/**
 * Multipart upload (Phase 7) — `FormData` sets its own boundary, so the
 * content-type header must NOT be forced to JSON. Envelope handling is
 * identical to `apiRequest`.
 */
export async function apiUpload<T>(path: string, file: File, accessToken: string): Promise<T> {
  const form = new FormData();
  form.append("file", file);

  let response: Response;
  try {
    response = await fetch(`${API_BASE}/api/v1${path}`, {
      method: "POST",
      headers: {
        accept: "application/json",
        authorization: `Bearer ${accessToken}`,
      },
      body: form,
    });
  } catch {
    throw new ApiRequestError(ERROR_CODES.SERVICE_UNAVAILABLE, "Could not reach the MintLaunch API.", 0);
  }

  return readEnvelope<T>(response);
}

/** Unwrap `{success,data}` / `{success:false,error}` exactly once. */
async function readEnvelope<T>(response: Response): Promise<T> {
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new ApiRequestError(
      ERROR_CODES.INTERNAL_ERROR,
      "The API returned an unreadable response.",
      response.status,
    );
  }

  if (isApiSuccess<T>(payload)) {
    return payload.data;
  }
  if (isApiFailure(payload)) {
    throw new ApiRequestError(payload.error.code, payload.error.message, response.status, payload.error.details);
  }
  throw new ApiRequestError(
    ERROR_CODES.INTERNAL_ERROR,
    "The API returned an unexpected response.",
    response.status,
  );
}
