/**
 * Lead request schemas (docs/AGENTS.md §3: validated at the boundary; the
 * "does this site exist" rule lives in the service).
 */

import { z } from "zod";
import { LeadStatus } from "@mintlaunch/shared";

/** `POST /api/v1/leads` — public capture from a preview, live site, or `/custom`. */
export const createLeadSchema = z
  .object({
    siteSlug: z.string().trim().min(1).max(120).optional(),
    name: z.string().trim().min(1, "Name is required.").max(120),
    email: z.string().trim().toLowerCase().email().max(254),
    phone: z.string().trim().min(1).max(30).optional(),
    message: z.string().trim().min(1).max(2000).optional(),
    source: z.string().trim().min(1).max(120).optional(),
  })
  .refine((data) => Boolean(data.siteSlug) || data.source === "CUSTOM_DESIGN", {
    message: "siteSlug is required.",
    path: ["siteSlug"],
  });

/** `GET /api/v1/leads` query — optional narrow to one of the caller's sites. */
export const listLeadsQuerySchema = z.object({
  siteId: z.string().trim().min(1).max(64).optional(),
});

/** `PATCH /api/v1/leads/:id` */
export const leadIdParamSchema = z.object({
  id: z.string().trim().min(1).max(64),
});

/** `PATCH /api/v1/leads/:id` — explicit tuple keeps the enum byte-identical
 *  to Prisma's `LeadStatus` (docs/AGENTS.md §3 enum sync rule). */
export const updateLeadSchema = z.object({
  status: z.enum([
    LeadStatus.NEW,
    LeadStatus.CONTACTED,
    LeadStatus.DEPLOYED,
    LeadStatus.CLOSED,
  ]),
});
