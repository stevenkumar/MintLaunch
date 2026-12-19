/**
 * Template request schemas (docs/AGENTS.md §3: shape is validated at the
 * boundary; business rules such as "is this a known category" live in the
 * service, which also needs the narrowing for Prisma's enum types).
 */

import { z } from "zod";

/** `GET /api/v1/templates?category=&limit=&offset=` */
export const listTemplatesQuerySchema = z.object({
  category: z.string().trim().min(1).max(40).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  offset: z.coerce.number().int().min(0).default(0),
});

/** `GET /api/v1/templates/:slug` */
export const templateSlugParamSchema = z.object({
  slug: z.string().trim().min(1).max(100),
});
