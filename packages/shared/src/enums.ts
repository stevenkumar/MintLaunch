/**
 * MintLaunch shared enums.
 *
 * RULE (docs/AGENTS.md §3): every value in this file must stay byte-for-byte
 * identical to the matching enum in `apps/api/prisma/schema.prisma`, which is
 * the source of truth for persistence. Change both, or change neither.
 *
 * Each enum is exported three ways so call sites never need `any`:
 *   - `Role`            -> the union type, for annotations
 *   - `Role.SUPER_ADMIN`-> the runtime string value
 *   - `ROLES`           -> a frozen readonly array, for iteration/validation
 */

/** Who a user is in the MintLaunch platform. Mirrors Prisma enum `Role`. */
export const Role = {
  SUPER_ADMIN: "SUPER_ADMIN",
  CLIENT: "CLIENT",
  USER: "USER",
} as const;

export type Role = (typeof Role)[keyof typeof Role];

export const ROLES: readonly Role[] = Object.values(Role);

/**
 * The locked V1 starter verticals. Mirrors Prisma enum `TemplateCategory`.
 * docs/AGENTS.md §5: never add, rename or remove a member.
 */
export const TemplateCategory = {
  PORTFOLIO: "PORTFOLIO",
  AGENCY: "AGENCY",
  LOCAL_BUSINESS: "LOCAL_BUSINESS",
  SAAS: "SAAS",
} as const;

export type TemplateCategory = (typeof TemplateCategory)[keyof typeof TemplateCategory];

export const TEMPLATE_CATEGORIES: readonly TemplateCategory[] = Object.values(TemplateCategory);

/** Lifecycle of a generated site. Mirrors Prisma enum `SiteStatus`. */
export const SiteStatus = {
  PREVIEW: "PREVIEW",
  LIVE: "LIVE",
  EXPIRED: "EXPIRED",
  SUSPENDED: "SUSPENDED",
} as const;

export type SiteStatus = (typeof SiteStatus)[keyof typeof SiteStatus];

export const SITE_STATUSES: readonly SiteStatus[] = Object.values(SiteStatus);

/** Pipeline stage of a launch lead. Mirrors Prisma enum `LeadStatus`. */
export const LeadStatus = {
  NEW: "NEW",
  CONTACTED: "CONTACTED",
  DEPLOYED: "DEPLOYED",
  CLOSED: "CLOSED",
} as const;

export type LeadStatus = (typeof LeadStatus)[keyof typeof LeadStatus];

export const LEAD_STATUSES: readonly LeadStatus[] = Object.values(LeadStatus);

/** Display labels for the locked verticals. Pure presentation, no logic. */
export const TEMPLATE_CATEGORY_LABELS: Record<TemplateCategory, string> = {
  PORTFOLIO: "Portfolio",
  AGENCY: "Agency",
  LOCAL_BUSINESS: "Local business",
  SAAS: "SaaS",
};

/** Type guard for untrusted strings (query params, request bodies). */
export function isTemplateCategory(value: string): value is TemplateCategory {
  return (TEMPLATE_CATEGORIES as readonly string[]).includes(value);
}
