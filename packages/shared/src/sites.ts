/**
 * Site (preview instance) contracts — shared between `apps/api` and `apps/web`
 * (docs/AGENTS.md §3: the single source of truth for cross-workspace types).
 *
 * Persistence shape lives in `apps/api/prisma/schema.prisma`; if the two ever
 * disagree, Prisma wins and this file is updated to match.
 */

import type { SiteStatus, TemplateCategory } from "./enums";

/** The template a site was instantiated from — enough to render a preview. */
export interface SiteTemplateRef {
  id: string;
  slug: string;
  name: string;
  category: TemplateCategory;
  description: string;
  /** React component key the full template UI will use (Phase 2+). */
  componentKey: string;
  /**
   * JSON Schema of editable fields. The renderer uses its `fields` array
   * order to compensate for PostgreSQL `jsonb` reordering content keys
   * (jsonb sorts keys by length — arrays keep their order).
   */
  fieldsSchema: unknown;
}

/** `POST /api/v1/sites` request body. */
export interface SiteCreateInput {
  templateSlug: string;
  /** Optional guest identity captured at instantiation time. */
  guestName?: string;
  guestEmail?: string;
}

/** `PATCH /api/v1/sites/:id` request body — replace the site's own content. */
export interface SiteUpdateInput {
  /**
   * Full override layer, validated server-side against the template's
   * `fieldsSchema`. Keys absent here keep falling back to `Template.defaultData`.
   */
  customData: Record<string, unknown>;
}

/** `POST /api/v1/sites/:id/publish` request body. */
export interface SitePublishInput {
  /**
   * Optional public slug for the live site. When omitted the preview slug
   * is kept. Must not start with `preview-` (reserved for generated previews).
   */
  slug?: string;
}

/** A site as listed on the owner's dashboard — lighter than `SiteDetail`. */
export interface SiteSummary {
  id: string;
  slug: string;
  status: SiteStatus;
  /** How many leads this site has captured. */
  leadCount: number;
  /** Minimal template reference for display on list rows. */
  template: {
    id: string;
    slug: string;
    name: string;
    category: TemplateCategory;
    componentKey: string;
  };
  /** ISO-8601 timestamps. */
  createdAt: string;
  updatedAt: string;
}

/** A site as returned by the API — the preview page's only data source. */
export interface SiteDetail {
  id: string;
  slug: string;
  status: SiteStatus;
  /** `Template.defaultData` deep-merged with per-site `customData`. */
  content: unknown;
  /** ISO-8601 timestamps. */
  createdAt: string;
  updatedAt: string;
  template: SiteTemplateRef;
}
