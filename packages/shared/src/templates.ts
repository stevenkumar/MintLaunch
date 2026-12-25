/**
 * Template catalogue contracts — shared between `apps/api` and `apps/web`
 * (docs/AGENTS.md §3: the single source of truth for cross-workspace types).
 *
 * Persistence shape lives in `apps/api/prisma/schema.prisma`; if the two ever
 * disagree, Prisma wins and this file is updated to match.
 */

import type { TemplateCategory } from "./enums";

/** A catalogue card — the list payload, without the heavy JSON fields. */
export interface TemplateSummary {
  id: string;
  slug: string;
  name: string;
  category: TemplateCategory;
  description: string;
  videoUrl: string | null;
  thumbnailUrl: string | null;
  /** Prisma Decimal serialized as a plain string ("49.00") — never a float. */
  basePriceUsd: string;
  /** Prisma Decimal serialized as a plain string ("3999.00") — never a float. */
  basePriceInr: string;
}

/** `GET /api/v1/templates` query parameters (all optional). */
export interface TemplateListQuery {
  category?: TemplateCategory;
  limit?: number;
  offset?: number;
}

/** Paginated list payload — pagination lives in `data`, not in `meta`. */
export interface TemplateListResult {
  items: TemplateSummary[];
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}

/** `GET /api/v1/templates/:slug` — detail for the editor/preview runtime. */
export interface TemplateDetail extends TemplateSummary {
  /** React component key rendered by the preview/launch runtime. */
  componentKey: string;
  /** JSON Schema describing editable white-label fields. Validate at the editor boundary. */
  fieldsSchema: unknown;
  /** Pre-filled content merged under per-site custom data. */
  defaultData: unknown;
  isActive: boolean;
  /** ISO-8601 timestamps. */
  createdAt: string;
  updatedAt: string;
}

export type BudgetTier = "Starter" | "Pro" | "Signature";

/**
 * Derive a template's budget tier from its INR price (with USD fallback):
 * - Starter: <= 2999 INR (<= $39)
 * - Pro: 3000–5999 INR ($40–$79)
 * - Signature: >= 6000 INR (>= $80)
 */
export function getBudgetTier(basePriceInr: string, basePriceUsd?: string): BudgetTier {
  const inr = Number(basePriceInr);
  if (Number.isFinite(inr) && inr > 0) {
    if (inr <= 2999) return "Starter";
    if (inr <= 5999) return "Pro";
    return "Signature";
  }
  const usd = Number(basePriceUsd ?? "");
  if (Number.isFinite(usd) && usd > 0) {
    if (usd <= 39) return "Starter";
    if (usd <= 79) return "Pro";
    return "Signature";
  }
  return "Pro";
}
