/**
 * Auth request schemas (docs/AGENTS.md §3: validated at the boundary, parsed
 * types flow onward — no hand-rolled guards in the service layer).
 *
 * A ZodError thrown from `parse` is converted by the central error handler
 * into a 400 `VALIDATION_ERROR` envelope with per-field `details`.
 */

import { z } from "zod";

/** `POST /api/v1/auth/register` */
export const registerSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(72, "Password must be at most 72 characters."),
  name: z.string().trim().min(1, "Name cannot be empty.").max(100).optional(),
});

/** `POST /api/v1/auth/login` — no length floor beyond "non-empty" so old
 *  accounts keep working; the rulebook does not allow password policies to
 *  silently invalidate existing credentials. */
export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1, "Password is required.").max(72),
});

/** `POST /api/v1/auth/refresh` and `POST /api/v1/auth/logout` */
export const refreshSchema = z.object({
  refreshToken: z.string().min(1, "refreshToken is required.").max(512),
});

/** `POST /api/v1/auth/google` — Google Identity Services credential (ID token). */
export const googleAuthSchema = z.object({
  idToken: z.string().trim().min(10, "Google ID token is required.").max(4096),
});
