/**
 * `/api/v1/admin` routes — Super-Admin CMS endpoints (Phase 13).
 *
 * Protected by both `requireAuth` and `requireRole("SUPER_ADMIN")`.
 */

import { Router, type Request, type Response } from "express";
import type { AdminIntegrationsStatus } from "@mintlaunch/shared";
import { requireAuth, requireRole } from "../../core/auth/guards";
import { httpError, sendSuccess } from "../../core/utils/response";
import { env } from "../../env";
import { settingKeyParamSchema } from "../settings/settings.schemas";
import * as settingsService from "../settings/settings.service";
import {
  adminIdParamSchema,
  adminListLeadsQuerySchema,
  adminUpdateLeadSchema,
  adminUpdateTemplateSchema,
} from "./admin.schemas";
import * as adminService from "./admin.service";

const router = Router();

router.use(requireAuth, requireRole("SUPER_ADMIN"));

/** GET /api/v1/admin/overview */
router.get("/overview", async (_req: Request, res: Response): Promise<void> => {
  const stats = await adminService.getOverviewStats();
  sendSuccess(res, stats);
});

/** GET /api/v1/admin/integrations-status — boolean-only secret readiness flags. */
router.get("/integrations-status", (_req: Request, res: Response): void => {
  const status: AdminIntegrationsStatus = {
    razorpaySecretConfigured: Boolean(env.RAZORPAY_KEY_SECRET),
    googleEnvClientIdConfigured: Boolean(env.GOOGLE_CLIENT_ID),
    smtpConfigured: Boolean(env.SMTP_USER && env.SMTP_PASS),
    resendConfigured: Boolean(env.RESEND_API_KEY),
    notifyProvider: env.NOTIFY_PROVIDER,
  };
  sendSuccess(res, status);
});

/** GET /api/v1/admin/settings */
router.get("/settings", async (_req: Request, res: Response): Promise<void> => {
  const payload = await settingsService.getAdminSettings();
  sendSuccess(res, payload);
});

/** PATCH /api/v1/admin/settings/:key */
router.patch("/settings/:key", async (req: Request, res: Response): Promise<void> => {
  if (!req.auth) {
    throw httpError.unauthorized();
  }
  const { key } = settingKeyParamSchema.parse(req.params);
  const updated = await settingsService.updateSetting(key, req.body, req.auth.id);
  sendSuccess(res, updated);
});

/** GET /api/v1/admin/templates */
router.get("/templates", async (_req: Request, res: Response): Promise<void> => {
  const templates = await adminService.listAllTemplates();
  sendSuccess(res, templates);
});

/** PATCH /api/v1/admin/templates/:id */
router.patch("/templates/:id", async (req: Request, res: Response): Promise<void> => {
  const { id } = adminIdParamSchema.parse(req.params);
  const input = adminUpdateTemplateSchema.parse(req.body);
  const updated = await adminService.updateTemplate(id, input);
  sendSuccess(res, updated);
});

/** GET /api/v1/admin/leads */
router.get("/leads", async (req: Request, res: Response): Promise<void> => {
  const { status } = adminListLeadsQuerySchema.parse(req.query);
  const leads = await adminService.listAllLeads(status);
  sendSuccess(res, leads);
});

/** PATCH /api/v1/admin/leads/:id */
router.patch("/leads/:id", async (req: Request, res: Response): Promise<void> => {
  const { id } = adminIdParamSchema.parse(req.params);
  const { status } = adminUpdateLeadSchema.parse(req.body);
  const updated = await adminService.updateLeadStatus(id, status);
  sendSuccess(res, updated);
});

/** GET /api/v1/admin/sites */
router.get("/sites", async (_req: Request, res: Response): Promise<void> => {
  const sites = await adminService.listAllSites();
  sendSuccess(res, sites);
});

export default router;
