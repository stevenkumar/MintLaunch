/**
 * `/api/v1/leads` routes (docs/AGENTS.md §4: every response leaves through
 * `sendSuccess`; Express 5 forwards rejected handlers to the central error
 * handler, so a ZodError becomes a 400 `VALIDATION_ERROR`).
 *
 * POST is deliberately public — visitors on a preview never hold a token.
 * GET/PATCH are owner-only: they read and update leads across the caller's
 * own sites (Phase 4 dashboard).
 */

import { Router, type Request, type Response } from "express";
import { requireAuth } from "../../core/auth/guards";
import { httpError, sendSuccess } from "../../core/utils/response";
import {
  createLeadSchema,
  leadIdParamSchema,
  listLeadsQuerySchema,
  updateLeadSchema,
} from "./lead.schemas";
import * as leadService from "./lead.service";

const router = Router();

/** POST /api/v1/leads — capture a launch lead against a visible site. */
router.post("/", async (req: Request, res: Response): Promise<void> => {
  const input = createLeadSchema.parse(req.body);
  const receipt = await leadService.createLead(input);
  sendSuccess(res, receipt, { status: 201 });
});

/** GET /api/v1/leads — the caller's inbox across their own sites. */
router.get("/", requireAuth, async (req: Request, res: Response): Promise<void> => {
  if (!req.auth) {
    // requireAuth guarantees this; defensive so the type is honest.
    throw httpError.unauthorized();
  }
  const query = listLeadsQuerySchema.parse(req.query);
  const leads = await leadService.listLeadsForOwner(req.auth.id, query);
  sendSuccess(res, leads);
});

/** PATCH /api/v1/leads/:id — update the status of one of the caller's leads. */
router.patch("/:id", requireAuth, async (req: Request, res: Response): Promise<void> => {
  if (!req.auth) {
    throw httpError.unauthorized();
  }
  const { id } = leadIdParamSchema.parse(req.params);
  const input = updateLeadSchema.parse(req.body);
  const lead = await leadService.updateLeadStatus(id, req.auth.id, input.status);
  sendSuccess(res, lead);
});

export default router;
