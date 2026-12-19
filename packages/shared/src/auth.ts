/**
 * MintLaunch auth contracts — the wire shapes shared between `apps/api` and
 * `apps/web` (docs/AGENTS.md §3: types live in `packages/shared`, never
 * redeclared in an app).
 *
 * Deliberately dependency-free: no Express, no Zod, no Prisma.
 */

import type { Role } from "./enums";

/** The subset of a user record that is safe to return to any client. */
export interface AuthUser {
  id: string;
  email: string;
  /** `null` when the account was created without a display name. */
  name: string | null;
  role: Role;
  /** ISO-8601 timestamp of account creation. */
  createdAt: string;
}

/** `POST /api/v1/auth/register` body. */
export interface RegisterInput {
  email: string;
  /** Plaintext — only ever travels over the wire into the API. */
  password: string;
  name?: string;
}

/** `POST /api/v1/auth/login` body. */
export interface LoginInput {
  email: string;
  password: string;
}

/** `POST /api/v1/auth/refresh` and `POST /api/v1/auth/logout` body. */
export interface RefreshInput {
  refreshToken: string;
}

/**
 * Everything a client needs to establish a session. Returned by register,
 * login and refresh — never by `me`.
 */
export interface AuthSession {
  user: AuthUser;
  /** Short-lived JWT, sent as `Authorization: Bearer <token>`. */
  accessToken: string;
  /** Opaque, single-use (rotated on every refresh). Store it server-side hashed. */
  refreshToken: string;
  /** Access-token lifetime in seconds — clients refresh proactively. */
  accessTokenExpiresIn: number;
  /** ISO-8601 expiry of `refreshToken`. */
  refreshTokenExpiresAt: string;
}
