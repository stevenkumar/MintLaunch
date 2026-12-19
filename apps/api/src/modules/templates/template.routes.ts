/**
 * `/api/v1/templates` routes (docs/AGENTS.md §4: every response leaves
 * through `sendSuccess`; Express 5 forwards rejected handlers to the central
 * error handler, so a ZodError becomes a 400 `VALIDATION_ERROR`).
 */

import { Router, type Request, type Response } from "express";
import { sendSuccess } from "../../core/utils/response";
import { listTemplatesQuerySchema, templateSlugParamSchema } from "./template.schemas";
import * as templateService from "./template.service";

const router = Router();

/** GET /api/v1/templates — paginated, filterable public catalogue. */
router.get("/", async (req: Request, res: Response): Promise<void> => {
  const query = listTemplatesQuerySchema.parse(req.query);
  const result = await templateService.listTemplates(query);
  sendSuccess(res, result);
});

/** GET /api/v1/templates/:slug — full detail for the editor/preview runtime. */
router.get("/:slug", async (req: Request, res: Response): Promise<void> => {
  const { slug } = templateSlugParamSchema.parse(req.params);
  const template = await templateService.getTemplateBySlug(slug);
  sendSuccess(res, template);
});

export default router;
