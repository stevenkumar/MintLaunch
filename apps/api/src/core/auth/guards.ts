/**
 * Request guards (docs/AGENTS.md §2: `core/`, reusable infrastructure).
 *
 * `requireAuth` is the terminal middleware for protected routes: it verifies
 * the `Authorization: Bearer <jwt>` header and attaches the caller's identity
 * to `req.auth`. Any failure becomes a 401 through the central error handler.
 */

import type { NextFunction, Request, Response } from "express";
import type { Role } from "@mintlaunch/shared";
import { httpError } from "../utils/response";
import { verifyAccessToken } from "./tokens";

export interface AuthenticatedUser {
  id: string;
  role: Role;
}

declare module "express-serve-static-core" {
  interface Request {
    /** Set by `requireAuth` after a successful access-token check. */
    auth?: AuthenticatedUser;
  }
}

const BEARER_PREFIX = /^Bearer\s+/i;

/** Reject any request without a valid `Authorization: Bearer` access token. */
export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const header = req.header("authorization");

  if (typeof header !== "string" || !BEARER_PREFIX.test(header)) {
    next(httpError.unauthorized("Missing bearer access token."));
    return;
  }

  try {
    const claims = verifyAccessToken(header.replace(BEARER_PREFIX, "").trim());
    req.auth = { id: claims.sub, role: claims.role };
    next();
  } catch {
    // Deliberately generic: never reveal whether the token expired or is forged.
    next(httpError.unauthorized("The access token is invalid or expired."));
  }
}

/**
 * Attach `req.auth` when a valid token is present; allow the request through
 * anonymously when the header is absent. A header that IS present but invalid
 * still fails with 401 — silently ignoring a typo'd token would hide bugs.
 */
export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const header = req.header("authorization");

  if (typeof header !== "string" || header.trim().length === 0) {
    next();
    return;
  }

  if (!BEARER_PREFIX.test(header)) {
    next(httpError.unauthorized("The access token is invalid or expired."));
    return;
  }

  try {
    const claims = verifyAccessToken(header.replace(BEARER_PREFIX, "").trim());
    req.auth = { id: claims.sub, role: claims.role };
    next();
  } catch {
    next(httpError.unauthorized("The access token is invalid or expired."));
  }
}

/**
 * Enforce that the authenticated caller holds one of `allowedRoles`.
 * Must run after `requireAuth` (reads `req.auth`).
 */
export function requireRole(...allowedRoles: string[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.auth) {
      next(httpError.unauthorized("Authentication required."));
      return;
    }
    if (!allowedRoles.includes(req.auth.role)) {
      next(httpError.forbidden("Insufficient permissions"));
      return;
    }
    next();
  };
}
