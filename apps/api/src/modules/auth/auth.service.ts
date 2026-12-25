/**
 * Auth product logic (docs/AGENTS.md §2: `modules/` — knows about MintLaunch's
 * `User` model; all crypto and token mechanics live in `core/auth`).
 *
 * Flows:
 *   register -> create user (P2002 -> 409) + issue session
 *   login    -> verify credentials (timing-equalised) + issue session
 *   refresh  -> atomically rotate: revoke presented token, issue a new session
 *   logout   -> revoke the presented token (idempotent)
 *   me       -> the caller's public profile
 */

import crypto from "node:crypto";
import type { User } from "@prisma/client";
import { ERROR_CODES, type AuthSession, type AuthUser, type LoginInput, type RegisterInput } from "@mintlaunch/shared";
import { prisma } from "../../db/prisma";
import { env } from "../../env";
import { dummyVerify, hashPassword, verifyPassword } from "../../core/auth/password";
import { generateRefreshToken, hashRefreshToken, signAccessToken } from "../../core/auth/tokens";
import { AppError, httpError } from "../../core/utils/response";
import { getPublicSettings } from "../settings/settings.service";

/** Map a Prisma user row to the public wire shape — never leaks `passwordHash`. */
function toAuthUser(user: User): AuthUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
  };
}

/** Persist a fresh refresh token and package the full session for the client. */
async function issueSession(user: User): Promise<AuthSession> {
  const access = signAccessToken(user.id, user.role);
  const refresh = generateRefreshToken();

  await prisma.refreshToken.create({
    data: { token: refresh.tokenHash, userId: user.id, expiresAt: refresh.expiresAt },
  });

  return {
    user: toAuthUser(user),
    accessToken: access.token,
    refreshToken: refresh.token,
    accessTokenExpiresIn: access.expiresIn,
    refreshTokenExpiresAt: refresh.expiresAt.toISOString(),
  };
}

/** Narrow an unknown thrown value to Prisma's unique-constraint error. */
function isUniqueViolation(error: unknown): boolean {
  if (typeof error !== "object" || error === null) {
    return false;
  }
  const candidate = error as { name?: unknown; code?: unknown };
  return candidate.name === "PrismaClientKnownRequestError" && candidate.code === "P2002";
}

export async function register(input: RegisterInput): Promise<AuthSession> {
  const passwordHash = await hashPassword(input.password);

  try {
    const user = await prisma.user.create({
      data: {
        email: input.email,
        name: input.name ?? null,
        passwordHash,
      },
    });
    return await issueSession(user);
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw httpError.conflict("An account with that email already exists.");
    }
    throw error;
  }
}

export async function login(input: LoginInput): Promise<AuthSession> {
  const user = await prisma.user.findUnique({ where: { email: input.email } });

  if (!user) {
    // Burn the same CPU as a real verify so unknown emails are not detectable
    // by response timing (account enumeration defence).
    await dummyVerify(input.password);
    throw httpError.invalidCredentials();
  }

  const valid = await verifyPassword(input.password, user.passwordHash);
  if (!valid) {
    throw httpError.invalidCredentials();
  }

  return issueSession(user);
}

interface GoogleTokenInfo {
  aud?: unknown;
  email?: unknown;
  email_verified?: unknown;
  name?: unknown;
}

/** Verify a Google ID token via Google's tokeninfo endpoint and issue a MintLaunch session. */
export async function loginWithGoogle(idToken: string): Promise<AuthSession> {
  const { integrations } = await getPublicSettings();
  if (!integrations.googleAuthEnabled) {
    throw httpError.forbidden("Google Sign-In is currently disabled.");
  }

  const expectedClientId = integrations.googleClientId.trim() || env.GOOGLE_CLIENT_ID;
  if (!expectedClientId) {
    throw new AppError(
      ERROR_CODES.SERVICE_UNAVAILABLE,
      "Google Sign-In is not configured on this server.",
      503,
    );
  }

  let response: Response;
  try {
    response = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`,
      { signal: AbortSignal.timeout(5000) },
    );
  } catch {
    throw new AppError(
      ERROR_CODES.SERVICE_UNAVAILABLE,
      "Could not reach Google to verify your sign-in token.",
      503,
    );
  }

  if (!response.ok) {
    throw httpError.unauthorized("The Google sign-in token is invalid or expired.");
  }

  const raw: unknown = await response.json();
  const info: GoogleTokenInfo = typeof raw === "object" && raw !== null ? (raw as GoogleTokenInfo) : {};
  const verified = info.email_verified === true || info.email_verified === "true";

  if (info.aud !== expectedClientId || !verified || typeof info.email !== "string") {
    throw httpError.unauthorized("Google token verification failed.");
  }

  const normalizedEmail = info.email.trim().toLowerCase();
  const displayName = typeof info.name === "string" && info.name.trim().length > 0
    ? info.name.trim().slice(0, 100)
    : null;

  let user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (!user) {
    const randomPassword = crypto.randomBytes(32).toString("base64url");
    const passwordHash = await hashPassword(randomPassword);
    user = await prisma.user.create({
      data: {
        email: normalizedEmail,
        name: displayName,
        passwordHash,
      },
    });
  }

  return issueSession(user);
}

export async function refresh(rawToken: string): Promise<AuthSession> {
  const stored = await prisma.refreshToken.findUnique({
    where: { token: hashRefreshToken(rawToken) },
    include: { user: true },
  });

  if (!stored || stored.expiresAt.getTime() <= Date.now()) {
    throw httpError.unauthorized("The refresh token is invalid or expired.");
  }

  // Atomic rotation: only the first concurrent presenter wins (count === 1),
  // so a stolen-and-replayed token loses against the legitimate refresh.
  const rotated = await prisma.refreshToken.updateMany({
    where: { id: stored.id, revokedAt: null },
    data: { revokedAt: new Date() },
  });
  if (rotated.count === 0) {
    throw httpError.unauthorized("The refresh token is invalid or expired.");
  }

  return issueSession(stored.user);
}

/** Idempotent: revoking an unknown or already-revoked token still succeeds. */
export async function logout(rawToken: string): Promise<{ loggedOut: boolean }> {
  await prisma.refreshToken.updateMany({
    where: { token: hashRefreshToken(rawToken), revokedAt: null },
    data: { revokedAt: new Date() },
  });

  return { loggedOut: true };
}

export async function getMe(userId: string): Promise<AuthUser> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    // Token was valid but the account is gone — treat as re-authentication.
    throw httpError.unauthorized("The account no longer exists.");
  }

  return toAuthUser(user);
}
