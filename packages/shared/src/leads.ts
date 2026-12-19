/**
 * Launch-lead contracts — shared between `apps/api` and `apps/web`
 * (docs/AGENTS.md §3: the single source of truth for cross-workspace types).
 *
 * Persistence shape lives in `apps/api/prisma/schema.prisma`; if the two ever
 * disagree, Prisma wins and this file is updated to match.
 */

import type { LeadStatus } from "./enums";

/** `POST /api/v1/leads` request body — captured from a preview or live site. */
export interface LeadCreateInput {
  /** Slug of the site the lead was captured on. */
  siteSlug: string;
  name: string;
  email: string;
  phone?: string;
  message?: string;
  /** UTM source or referrer that produced the lead. */
  source?: string;
}

/** One lead as shown in the owner's inbox (`GET /api/v1/leads`). */
export interface LeadInboxItem {
  id: string;
  siteId: string;
  siteSlug: string;
  /** Display name of the template the lead's site was instantiated from. */
  templateName: string;
  name: string;
  email: string;
  phone: string | null;
  message: string | null;
  source: string | null;
  status: LeadStatus;
  /** ISO-8601 timestamps. */
  createdAt: string;
  updatedAt: string;
}

/** `PATCH /api/v1/leads/:id` request body — move a lead through the pipeline. */
export interface LeadUpdateInput {
  status: LeadStatus;
}

/** What the API acknowledges after storing a lead. */
export interface LeadReceipt {
  id: string;
  siteSlug: string;
  status: LeadStatus;
  /** ISO-8601 timestamp. */
  createdAt: string;
}
