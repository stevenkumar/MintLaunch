/**
 * `/api/v1/sites` routes (docs/AGENTS.md §4: every response leaves through
 * `sendSuccess`; Express 5 forwards rejected handlers to the central error
 * handler, so a ZodError becomes a 400 `VALIDATION_ERROR`).
 *
 * Creation accepts an optional bearer token: a logged-in caller owns the
 * site, an anonymous caller gets a guest preview (core/auth `optionalAuth`).
 */

import { Router, type Request, type Response } from "express";
import { optionalAuth, requireAuth } from "../../core/auth/guards";
import { httpError, sendSuccess } from "../../core/utils/response";
import {
  createSiteSchema,
  publishSiteSchema,
  siteIdParamSchema,
  siteSlugParamSchema,
  updateSiteSchema,
} from "./site.schemas";
import * as siteService from "./site.service";

const router = Router();

/** POST /api/v1/sites — instantiate a preview site from a template slug. */
router.post("/", optionalAuth, async (req: Request, res: Response): Promise<void> => {
  const input = createSiteSchema.parse(req.body);
  const site = await siteService.createSite(input, { ownerId: req.auth?.id });
  sendSuccess(res, site, { status: 201 });
});

/** GET /api/v1/sites — the caller's own sites (owner dashboard). */
router.get("/", requireAuth, async (req: Request, res: Response): Promise<void> => {
  if (!req.auth) {
    // requireAuth guarantees this; defensive so the type is honest.
    throw httpError.unauthorized();
  }
  const sites = await siteService.listOwnedSites(req.auth.id);
  sendSuccess(res, sites);
});

/** PATCH /api/v1/sites/:id — owner-only content update (Phase 5 editor). */
router.patch("/:id", requireAuth, async (req: Request, res: Response): Promise<void> => {
  if (!req.auth) {
    throw httpError.unauthorized();
  }
  const { id } = siteIdParamSchema.parse(req.params);
  const input = updateSiteSchema.parse(req.body);
  const site = await siteService.updateSiteContent(id, req.auth.id, input.customData);
  sendSuccess(res, site);
});

/** POST /api/v1/sites/:id/publish — owner-only PREVIEW -> LIVE (Phase 6). */
router.post("/:id/publish", requireAuth, async (req: Request, res: Response): Promise<void> => {
  if (!req.auth) {
    throw httpError.unauthorized();
  }
  const { id } = siteIdParamSchema.parse(req.params);
  const input = publishSiteSchema.parse(req.body ?? {});
  const site = await siteService.publishSite(id, req.auth.id, input.slug);
  sendSuccess(res, site);
});

/** POST /api/v1/sites/:id/unpublish — owner-only LIVE -> PREVIEW (Phase 6). */
router.post("/:id/unpublish", requireAuth, async (req: Request, res: Response): Promise<void> => {
  if (!req.auth) {
    throw httpError.unauthorized();
  }
  const { id } = siteIdParamSchema.parse(req.params);
  const site = await siteService.unpublishSite(id, req.auth.id);
  sendSuccess(res, site);
});

/** GET /api/v1/sites/:slug — full site payload for the preview runtime. */
router.get("/:slug", async (req: Request, res: Response): Promise<void> => {
  const { slug } = siteSlugParamSchema.parse(req.params);
  const site = await siteService.getSiteBySlug(slug);
  sendSuccess(res, site);
});

export default router;
