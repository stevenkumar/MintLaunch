/**
 * Media routes (docs/AGENTS.md §4: envelope in, envelope out).
 *
 *   POST   /api/v1/media       multipart upload (`file` field), owner-tracked
 *   GET    /api/v1/media       the caller's library, newest first
 *   DELETE /api/v1/media/:id   owner-only; non-owned ids 404
 *
 * multer parses the body; its errors are mapped to the envelope here so a
 * rejected upload is indistinguishable from any other validation failure.
 */

import { Router, type NextFunction, type Request, type Response } from "express";
import multer from "multer";
import { requireAuth } from "../../core/auth/guards";
import {
  MAX_UPLOAD_BYTES,
  ALLOWED_IMAGE_MIME_TYPES,
  allowedMimeList,
} from "../../core/media/storage";
import { AppError, httpError, sendSuccess } from "../../core/utils/response";
import { ERROR_CODES } from "@mintlaunch/shared";
import { mediaIdParamSchema } from "./media.schemas";
import * as mediaService from "./media.service";

const router = Router();

/** In-memory only: bytes are validated, then handed to `core/media`. */
const parseUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
      callback(null, true);
      return;
    }
    callback(httpError.badRequest(`Only these image types are allowed: ${allowedMimeList()}.`));
  },
}).single("file");

/** Translate multer's own errors into the API envelope's vocabulary. */
function mapUploadError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error; // fileFilter already produced a proper envelope error
  }
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return httpError.badRequest(
        `Images must be ${Math.floor(MAX_UPLOAD_BYTES / (1024 * 1024))} MB or smaller.`,
      );
    }
    if (error.code === "LIMIT_UNEXPECTED_FILE") {
      return httpError.badRequest('Send the image in a "file" form field.');
    }
    return httpError.badRequest(`Upload rejected: ${error.message}.`);
  }
  return new AppError(ERROR_CODES.INTERNAL_ERROR, "Could not process the upload.", 500, [], false);
}

/** Run multer as Express middleware, converting failures to AppErrors. */
function uploadSingle(req: Request, res: Response, next: NextFunction): void {
  parseUpload(req, res, (error: unknown) => {
    if (error !== undefined && error !== null) {
      next(mapUploadError(error));
      return;
    }
    next();
  });
}

/** POST /api/v1/media — store one image and return its public URL. */
router.post("/", requireAuth, uploadSingle, async (req: Request, res: Response): Promise<void> => {
  if (!req.auth) {
    throw httpError.unauthorized();
  }
  if (req.file === undefined) {
    throw httpError.badRequest('Attach the image in a "file" form field.');
  }
  const asset = await mediaService.uploadMedia(req.file, req.auth.id);
  sendSuccess(res, asset, { status: 201 });
});

/** GET /api/v1/media — the caller's media library. */
router.get("/", requireAuth, async (req: Request, res: Response): Promise<void> => {
  if (!req.auth) {
    throw httpError.unauthorized();
  }
  const assets = await mediaService.listMedia(req.auth.id);
  sendSuccess(res, assets);
});

/** DELETE /api/v1/media/:id — owner-only removal. */
router.delete("/:id", requireAuth, async (req: Request, res: Response): Promise<void> => {
  if (!req.auth) {
    throw httpError.unauthorized();
  }
  const { id } = mediaIdParamSchema.parse(req.params);
  const result = await mediaService.deleteMedia(id, req.auth.id);
  sendSuccess(res, result);
});

export default router;
