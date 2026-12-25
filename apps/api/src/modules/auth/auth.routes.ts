/**
 * `/api/v1/auth` routes (docs/AGENTS.md §4: every response leaves through
 * `sendSuccess`/`sendError` — never a bare payload).
 *
 * Express 5 forwards rejected promise handlers to the central error handler
 * automatically, so no async wrapper is needed; a thrown `ZodError` becomes a
 * 400 `VALIDATION_ERROR`, an `AppError` keeps its own status/code.
 */

import { Router, type Request, type Response } from "express";
import { requireAuth } from "../../core/auth/guards";
import { httpError, sendSuccess } from "../../core/utils/response";
import { googleAuthSchema, loginSchema, refreshSchema, registerSchema } from "./auth.schemas";
import * as authService from "./auth.service";

const router = Router();

/** POST /api/v1/auth/register — 201 with a full session. */
router.post("/register", async (req: Request, res: Response): Promise<void> => {
  const input = registerSchema.parse(req.body);
  const session = await authService.register(input);
  sendSuccess(res, session, { status: 201 });
});

/** POST /api/v1/auth/login — 200 with a full session. */
router.post("/login", async (req: Request, res: Response): Promise<void> => {
  const input = loginSchema.parse(req.body);
  const session = await authService.login(input);
  sendSuccess(res, session);
});

/** POST /api/v1/auth/google — verify Google ID token and issue a MintLaunch session. */
router.post("/google", async (req: Request, res: Response): Promise<void> => {
  const { idToken } = googleAuthSchema.parse(req.body);
  const session = await authService.loginWithGoogle(idToken);
  sendSuccess(res, session);
});

/** POST /api/v1/auth/refresh — rotates the refresh token, 200 session. */
router.post("/refresh", async (req: Request, res: Response): Promise<void> => {
  const { refreshToken } = refreshSchema.parse(req.body);
  const session = await authService.refresh(refreshToken);
  sendSuccess(res, session);
});

/** POST /api/v1/auth/logout — revokes the refresh token, 200 idempotent. */
router.post("/logout", async (req: Request, res: Response): Promise<void> => {
  const { refreshToken } = refreshSchema.parse(req.body);
  const result = await authService.logout(refreshToken);
  sendSuccess(res, result);
});

/** GET /api/v1/auth/me — the caller's public profile (Bearer required). */
router.get("/me", requireAuth, async (req: Request, res: Response): Promise<void> => {
  if (!req.auth) {
    // requireAuth guarantees this; defensive so the type is honest.
    throw httpError.unauthorized();
  }
  const user = await authService.getMe(req.auth.id);
  sendSuccess(res, user);
});

export default router;
