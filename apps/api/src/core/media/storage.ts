/**
 * Local-disk media storage (docs/AGENTS.md §2: `core/` — reusable
 * infrastructure that knows nothing about `Template`, `SiteInstance` or any
 * other MintLaunch model; the 80/20 rule).
 *
 * Files land in `<api>/uploads/<uuid>.<ext>` with a strict key format so the
 * static mount can reject path traversal before touching the filesystem.
 * The database row (ownership, metadata) belongs to `modules/media/`.
 */

import { randomUUID } from "node:crypto";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import type { Response } from "express";
import express from "express";
import { env } from "../../env";

/** Absolute, git-ignored directory every upload is written to. */
export const UPLOAD_ROOT = resolve(process.cwd(), "uploads");

/** Hard cap enforced by multer before a byte is buffered in memory. */
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

/** The only MIME types accepted — extension and magic bytes are not trusted. */
export const ALLOWED_IMAGE_MIME_TYPES: ReadonlyMap<string, string> = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
  ["image/svg+xml", "svg"],
  ["image/avif", "avif"],
]);

/** Human-readable allow-list for error messages. */
export function allowedMimeList(): string {
  return [...ALLOWED_IMAGE_MIME_TYPES.keys()].join(", ");
}

/**
 * Storage key format: `<uuid>.<ext>`. Anything else never reaches the
 * filesystem — this is the path-traversal guard for `removeUpload`.
 */
const KEY_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.[a-z0-9]{2,5}$/;

let uploadsDirReady = false;

function ensureUploadsDir(): void {
  if (!uploadsDirReady) {
    mkdirSync(UPLOAD_ROOT, { recursive: true });
    uploadsDirReady = true;
  }
}

/**
 * Persist an in-memory upload and return its storage key plus the absolute
 * URL that content should store. Throws only on filesystem errors — MIME and
 * size rules are enforced by the caller's multer configuration.
 */
export function saveUpload(buffer: Buffer, mimeType: string): { key: string; url: string } {
  const extension = ALLOWED_IMAGE_MIME_TYPES.get(mimeType);
  if (extension === undefined) {
    throw new Error(`Refusing to store unsupported MIME type '${mimeType}'.`);
  }
  ensureUploadsDir();
  const key = `${randomUUID()}.${extension}`;
  // writeFileSync on purpose: uploads are ≤ 5 MB and a half-written file
  // must never be visible under its final key.
  writeFileSync(resolve(UPLOAD_ROOT, key), buffer);
  return { key, url: `${env.PUBLIC_API_URL}/uploads/${key}` };
}

/** Delete a stored upload. Unknown keys and already-gone files are no-ops. */
export function removeUpload(key: string): void {
  if (!KEY_PATTERN.test(key)) {
    return; // never let a crafted key reach rmSync
  }
  try {
    rmSync(resolve(UPLOAD_ROOT, key), { force: true });
  } catch {
    // A missing or locked file must not fail the API call — the row is the
    // source of truth for "does this asset exist".
  }
}

/**
 * `GET /uploads/<key>` — serve the directory with the one header helmet
 * would otherwise block: previews run on a different origin (web :3000 vs
 * api :4000), and `Cross-Origin-Resource-Policy: same-origin` would stop the
 * browser from rendering the image. Keys are UUID-shaped, so `dotfiles` and
 * the default static fall-throughs are safe.
 */
export function uploadsStatic(): ReturnType<typeof express.static> {
  ensureUploadsDir();
  return express.static(UPLOAD_ROOT, {
    index: false,
    dotfiles: "deny",
    // Keys are content-immutable (a new upload is always a new UUID).
    immutable: true,
    maxAge: "7d",
    setHeaders: (res: Response) => {
      res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    },
  });
}
