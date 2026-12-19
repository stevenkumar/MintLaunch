/**
 * Site request schemas (docs/AGENTS.md §3: shape is validated at the boundary;
 * business rules such as "does this template exist and is it active" live in
 * the service).
 */

import { z } from "zod";

/** `POST /api/v1/sites` */
export const createSiteSchema = z.object({
  templateSlug: z.string().trim().min(1).max(100),
  guestName: z.string().trim().min(1).max(100).optional(),
  guestEmail: z.string().trim().toLowerCase().email().max(254).optional(),
});

/** `GET /api/v1/sites/:slug` */
export const siteSlugParamSchema = z.object({
  slug: z.string().trim().min(1).max(120),
});

/** `PATCH /api/v1/sites/:id` — id-based because only the owner may write. */
export const siteIdParamSchema = z.object({
  id: z.string().trim().min(1).max(64),
});

/** `PATCH /api/v1/sites/:id` — shape only; fieldsSchema rules live in the
 *  service (site.fields.ts) because they differ per template. */
export const updateSiteSchema = z.object({
  customData: z.record(z.string(), z.unknown()),
});

/** `POST /api/v1/sites/:id/publish` — optional public slug, normalised to
 *  lowercase; the `preview-` reservation is enforced in the service. */
export const publishSiteSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(3)
    .max(64)
    .regex(
      /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])$/,
      "Use 3-64 lowercase letters, numbers or hyphens (must start and end with a letter or number).",
    )
    .optional(),
});
