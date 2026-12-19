/**
 * Media contracts (docs/AGENTS.md §3: cross-workspace shape of a stored
 * upload — mirrors the Prisma `MediaAsset` model byte-for-byte in meaning).
 *
 * `key` stays server-side: it is the storage filename, not part of the
 * public API surface. Views only ever need `url`.
 */

/** One stored upload as returned by `/api/v1/media`. */
export interface MediaAsset {
  id: string;
  /** Absolute URL the browser can load the file from. */
  url: string;
  mimeType: string;
  sizeBytes: number;
  /** Intrinsic pixel size when known; `null` for non-images or unknown. */
  width: number | null;
  height: number | null;
  /** ISO-8601 timestamp. */
  createdAt: string;
}

/** `POST /api/v1/media` response — the asset plus the URL to save into content. */
export type MediaUploadResult = MediaAsset;
