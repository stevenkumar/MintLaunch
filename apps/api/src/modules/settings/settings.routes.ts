import { Router, type Request, type Response } from "express";
import { sendSuccess } from "../../core/utils/response";
import * as settingsService from "./settings.service";

const router = Router();

/** GET /api/v1/settings/public — public global site settings. */
router.get("/public", async (_req: Request, res: Response): Promise<void> => {
  const settings = await settingsService.getPublicSettings();
  sendSuccess(res, settings);
});

export default router;
