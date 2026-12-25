/**
 * Express application factory.
 *
 * Middleware order matters and is deliberate:
 *   security -> CORS -> body parsing -> correlation id -> request log
 *   -> routes -> 404 -> central error handler
 *
 * Mounted route groups (docs/AGENTS.md §1): health, auth (2A), templates
 * (2B), sites (2C), leads (2D), media (7) + the /uploads static mount.
 */

import cors from "cors";
import express, { type Express, type NextFunction, type Request, type Response } from "express";
import helmet from "helmet";
import { ERROR_CODES } from "@mintlaunch/shared";
import { prisma } from "./db/prisma";
import { corsOrigins } from "./env";
import authRoutes from "./modules/auth/auth.routes";
import adminRoutes from "./modules/admin/admin.routes";
import leadRoutes from "./modules/leads/lead.routes";
import mediaRoutes from "./modules/media/media.routes";
import paymentRoutes from "./modules/payments/payment.routes";
import settingsRoutes from "./modules/settings/settings.routes";
import siteRoutes from "./modules/sites/site.routes";
import templateRoutes from "./modules/templates/template.routes";
import {
  AppError,
  errorHandler,
  notFoundHandler,
  requestLogger,
  requestIdMiddleware,
  sendSuccess,
} from "./core/utils/response";
import { logger } from "./core/utils/logger";
import { withTimeout } from "./core/utils/withTimeout";
import { uploadsStatic } from "./core/media/storage";

/** A health probe must never hold a connection open. */
const HEALTH_PROBE_TIMEOUT_MS = 2500;

export function createApp(): Express {
  const app = express();

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(
    cors({
      origin: corsOrigins.length > 0 ? [...corsOrigins] : false,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));

  app.use(requestIdMiddleware);
  app.use(requestLogger);

  app.use("/api/v1/auth", authRoutes);
  app.use("/api/v1/templates", templateRoutes);
  app.use("/api/v1/sites", siteRoutes);
  app.use("/api/v1/leads", leadRoutes);
  app.use("/api/v1/media", mediaRoutes);
  app.use("/api/v1/payments", paymentRoutes);
  app.use("/api/v1/settings", settingsRoutes);
  app.use("/api/v1/admin", adminRoutes);
  // Stored uploads (Phase 7) — mounted after the API so a stray /uploads
  // path can never shadow a route, and before 404 so real files resolve.
  app.use("/uploads", uploadsStatic());
  registerHealthRoute(app);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

/**
 * `GET /api/v1/health`
 *
 * Success: 200 { success: true, data: { status: "ok", db: "connected", timestamp } }
 * Degraded: 503 { success: false, error: { code: "DB_UNAVAILABLE", ... } }
 *
 * The endpoint reports the real database state rather than claiming
 * "connected" unconditionally (docs/AGENTS.md §8).
 */
function registerHealthRoute(app: Express): void {
  app.get("/api/v1/health", async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await withTimeout(
        prisma.$queryRaw`SELECT 1`,
        HEALTH_PROBE_TIMEOUT_MS,
        `Database health probe timed out after ${HEALTH_PROBE_TIMEOUT_MS}ms.`,
      );

      sendSuccess(res, {
        status: "ok",
        db: "connected",
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      logger.warn("health check degraded", {
        reason: error instanceof Error ? error.message : String(error),
      });

      next(new AppError(ERROR_CODES.DB_UNAVAILABLE, "Database connection is unavailable.", 503));
    }
  });
}
