/**
 * Access + refresh token primitives (docs/AGENTS.md §2: `core/`, reusable
 * infrastructure).
 *
 * Access token  — short-lived JWT (HS256), stateless, carries `sub` + `role`.
 * Refresh token — opaque 32-byte random string. The database stores only its
 *                 SHA-256 hash (column `RefreshToken.token`), so a database
 *                 leak never yields a usable token. Rotated on every refresh.
 */

import { createHash, randomBytes } from "node:crypto";
import jwt from "jsonwebtoken";
import { ROLES, type Role } from "@mintlaunch/shared";
import { env } from "../../env";

export interface AccessTokenClaims {
  /** Subject — the user id. */
  sub: string;
  role: Role;
  /** Discriminator: rejects tokens minted for another purpose. */
  typ: "access";
}

function isRole(value: string): value is Role {
  return (ROLES as readonly string[]).includes(value);
}

export interface SignedAccessToken {
  token: string;
  /** Lifetime in seconds — surfaced to clients as `accessTokenExpiresIn`. */
  expiresIn: number;
}

/** Mint a signed access token for a user. */
export function signAccessToken(userId: string, role: Role): SignedAccessToken {
  const expiresIn = env.JWT_ACCESS_TTL_SECONDS;
  const token = jwt.sign({ role, typ: "access" }, env.JWT_SECRET, {
    algorithm: "HS256",
    subject: userId,
    expiresIn,
  });

  return { token, expiresIn };
}

/**
 * Verify an access token. Throws on anything unexpected — callers
 * (`core/auth/guards.ts`) translate the failure into a 401 envelope; the
 * message never reaches a client.
 */
export function verifyAccessToken(token: string): AccessTokenClaims {
  let payload: string | jwt.JwtPayload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch {
    throw new Error("Access token is invalid or expired.");
  }

  if (typeof payload === "string") {
    throw new Error("Access token is malformed.");
  }

  // Explicit `unknown` locals so every narrowing step is visible (§3: no silent any).
  const sub: unknown = payload.sub;
  const role: unknown = payload.role;
  const typ: unknown = payload.typ;

  if (typeof sub !== "string" || typeof role !== "string" || typ !== "access" || !isRole(role)) {
    throw new Error("Access token claims are invalid.");
  }

  return { sub, role, typ: "access" };
}

export interface GeneratedRefreshToken {
  /** Raw token — returned to the client exactly once, never persisted. */
  token: string;
  /** SHA-256 hex digest — the only form stored in `RefreshToken.token`. */
  tokenHash: string;
  expiresAt: Date;
}

/** Mint a new opaque refresh token with its expiry. */
export function generateRefreshToken(): GeneratedRefreshToken {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 86_400_000);

  return { token, tokenHash: hashRefreshToken(token), expiresAt };
}

/** SHA-256 hex of a raw refresh token — used for lookup and storage. */
export function hashRefreshToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}
