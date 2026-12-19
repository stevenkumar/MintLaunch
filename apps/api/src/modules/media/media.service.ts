/**
 * Media product logic (docs/AGENTS.md §2: `modules/` — knows about MintLaunch's
 * `MediaAsset` model and uploader ownership; the storage itself is `core/media`).
 *
 * Every route is authenticated, so an asset always has an uploader; the
 * schema keeps `uploaderId` nullable only because a future guest-upload flow
 * may drop it. Deletion is owner-scoped and 404s for everyone else (no
 * existence leak — same rule as sites and leads).
 */

import type { MediaAsset } from "@mintlaunch/shared";
import { prisma } from "../../db/prisma";
import { httpError } from "../../core/utils/response";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_UPLOAD_BYTES,
  allowedMimeList,
  removeUpload,
  saveUpload,
} from "../../core/media/storage";

/** The slice of `Express.Multer.File` the service actually needs. */
export interface UploadedFile {
  buffer: Buffer;
  mimetype: string;
  size: number;
}

/** One `MediaAsset` row as returned by Prisma. */
type MediaRow = {
  id: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  createdAt: Date;
};

/** `key` is storage-internal and never leaves the API. */
function toContract(row: MediaRow): MediaAsset {
  return {
    id: row.id,
    url: row.url,
    mimeType: row.mimeType,
    sizeBytes: row.sizeBytes,
    width: row.width,
    height: row.height,
    createdAt: row.createdAt.toISOString(),
  };
}

/**
 * Validate (belt-and-braces — multer already enforced both rules), persist
 * the bytes and create the owning row. Returns the public contract.
 */
export async function uploadMedia(file: UploadedFile, uploaderId: string): Promise<MediaAsset> {
  if (file.buffer.byteLength === 0) {
    throw httpError.badRequest("The uploaded file is empty.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw httpError.badRequest(
      `Images must be ${Math.floor(MAX_UPLOAD_BYTES / (1024 * 1024))} MB or smaller.`,
    );
  }
  if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
    throw httpError.badRequest(`Only these image types are allowed: ${allowedMimeList()}.`);
  }

  const { key, url } = saveUpload(file.buffer, file.mimetype);

  try {
    const row = await prisma.mediaAsset.create({
      data: {
        key,
        url,
        mimeType: file.mimetype,
        sizeBytes: file.buffer.byteLength,
        uploaderId,
      },
    });
    return toContract(row);
  } catch (error) {
    // A failed row must not strand the bytes on disk.
    removeUpload(key);
    throw error;
  }
}

/** The caller's uploads, newest first — the editor's media library. */
export async function listMedia(uploaderId: string): Promise<MediaAsset[]> {
  const rows = await prisma.mediaAsset.findMany({
    where: { uploaderId },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return rows.map(toContract);
}

/**
 * Delete one of the caller's assets: remove the bytes, then the row.
 * A non-owned id is indistinguishable from a missing one (404).
 */
export async function deleteMedia(id: string, uploaderId: string): Promise<{ id: string }> {
  const row = await prisma.mediaAsset.findFirst({
    where: { id, uploaderId },
    select: { id: true, key: true },
  });

  if (row === null) {
    throw httpError.notFound("No media asset exists with that id.");
  }

  removeUpload(row.key);
  await prisma.mediaAsset.delete({ where: { id: row.id } });
  return { id: row.id };
}
