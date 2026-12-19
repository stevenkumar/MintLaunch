/**
 * Site instantiation product logic (docs/AGENTS.md §2: `modules/` — knows
 * about MintLaunch's `SiteInstance` and `Template` models).
 *
 * A site is created in `PREVIEW` status from an active template. The site's
 * `customData` starts empty; the public read path deep-merges the template's
 * `defaultData` underneath it, so re-seeding a template flows through to
 * existing previews while per-site edits always win.
 */

import { randomBytes } from "node:crypto";
import { Prisma } from "@prisma/client";
import type { SiteDetail, SiteStatus, SiteSummary } from "@mintlaunch/shared";
import { prisma } from "../../db/prisma";
import { httpError } from "../../core/utils/response";
import { validateCustomData } from "./site.fields";

type TemplateRef = SiteDetail["template"];

/** A `Template` row as selected by the site queries (no relations needed). */
type TemplateRow = TemplateRef & { defaultData: unknown };

/** The scalar shape every site row carries, regardless of `include`. */
type SiteRow = {
  id: string;
  slug: string;
  status: SiteStatus;
  customData: unknown;
  createdAt: Date;
  updatedAt: Date;
};

/** One place that turns (site row + template row) into the API contract. */
function buildSiteDetail(site: SiteRow, template: TemplateRow): SiteDetail {
  return {
    id: site.id,
    slug: site.slug,
    status: site.status,
    // template.defaultData first: per-site customData wins on conflicts.
    content: deepMerge(template.defaultData, site.customData),
    createdAt: site.createdAt.toISOString(),
    updatedAt: site.updatedAt.toISOString(),
    template: {
      id: template.id,
      slug: template.slug,
      name: template.name,
      category: template.category,
      description: template.description,
      componentKey: template.componentKey,
      fieldsSchema: template.fieldsSchema,
    },
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Deep-merge `override` onto `base`; arrays and primitives replace wholesale. */
function deepMerge(base: unknown, override: unknown): unknown {
  if (!isRecord(base) || !isRecord(override)) {
    return override === undefined ? base : override;
  }

  const merged: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(override)) {
    merged[key] = key in merged ? deepMerge(merged[key], value) : value;
  }
  return merged;
}

/** `preview-<8 hex>` — unique enough that a retry loop is belt-and-braces. */
function generateSiteSlug(): string {
  return `preview-${randomBytes(4).toString("hex")}`;
}

export interface CreateSiteInput {
  templateSlug: string;
  guestName?: string | undefined;
  guestEmail?: string | undefined;
}

export interface CreateSiteOptions {
  /** Set when the caller presented a valid access token (optional auth). */
  ownerId?: string;
}

export async function createSite(
  input: CreateSiteInput,
  options: CreateSiteOptions = {},
): Promise<SiteDetail> {
  const template = await prisma.template.findUnique({ where: { slug: input.templateSlug } });

  // Inactive/missing templates are indistinguishable — unpublished catalogue
  // entries must not be instantiable (same rule as the detail route).
  if (template === null || !template.isActive) {
    throw httpError.notFound(`No template exists with slug '${input.templateSlug}'.`);
  }

  const templateRef: TemplateRef = {
    id: template.id,
    slug: template.slug,
    name: template.name,
    category: template.category,
    description: template.description,
    componentKey: template.componentKey,
    fieldsSchema: template.fieldsSchema,
  };

  // Slug collisions on a 32-bit random suffix are vanishingly rare; retry a
  // couple of times before surfacing the conflict.
  let created: { id: string; slug: string; createdAt: Date; updatedAt: Date } | null = null;
  for (let attempt = 0; attempt < 3 && created === null; attempt += 1) {
    try {
      created = await prisma.siteInstance.create({
        data: {
          slug: generateSiteSlug(),
          templateId: template.id,
          ownerId: options.ownerId ?? null,
          guestName: input.guestName ?? null,
          guestEmail: input.guestEmail ?? null,
          customData: {},
          status: "PREVIEW",
        },
      });
    } catch (error) {
      const isUniqueCollision =
        error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
      if (!isUniqueCollision || attempt === 2) {
        throw error;
      }
    }
  }

  if (created === null) {
    throw httpError.conflict("Could not allocate a unique preview slug. Please retry.");
  }

  return {
    id: created.id,
    slug: created.slug,
    status: "PREVIEW",
    content: template.defaultData,
    createdAt: created.createdAt.toISOString(),
    updatedAt: created.updatedAt.toISOString(),
    template: templateRef,
  };
}

/** The caller's own sites for the dashboard — newest activity first. */
export async function listOwnedSites(ownerId: string): Promise<SiteSummary[]> {
  const sites = await prisma.siteInstance.findMany({
    where: { ownerId },
    include: {
      template: { select: { id: true, slug: true, name: true, category: true, componentKey: true } },
      _count: { select: { leads: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return sites.map((site) => ({
    id: site.id,
    slug: site.slug,
    status: site.status,
    leadCount: site._count.leads,
    template: site.template,
    createdAt: site.createdAt.toISOString(),
    updatedAt: site.updatedAt.toISOString(),
  }));
}

export async function getSiteBySlug(slug: string): Promise<SiteDetail> {
  const site = await prisma.siteInstance.findUnique({
    where: { slug },
    include: { template: true },
  });

  // Suspended/expired sites behave exactly like missing ones on the public
  // read path — no status leak, no content leak.
  if (site === null || (site.status !== "PREVIEW" && site.status !== "LIVE")) {
    throw httpError.notFound(`No site exists with slug '${slug}'.`);
  }

  return buildSiteDetail(site, site.template);
}

/**
 * Replace a site's `customData` (Phase 5 editor).
 *
 * Ownership is part of the lookup: a site that is not the caller's is
 * indistinguishable from one that does not exist (no existence leak). The
 * payload is validated against the template's `fieldsSchema` before writing,
 * and the returned detail carries the freshly merged content so the editor
 * can re-render immediately.
 */
export async function updateSiteContent(
  siteId: string,
  ownerId: string,
  customData: Record<string, unknown>,
): Promise<SiteDetail> {
  const site = await prisma.siteInstance.findFirst({
    where: { id: siteId, ownerId },
    include: { template: true },
  });

  if (site === null) {
    throw httpError.notFound("No site exists with that id.");
  }

  const details = validateCustomData(site.template.fieldsSchema, customData);
  if (details.length > 0) {
    throw httpError.validation("Some fields are invalid.", details);
  }

  const updated = await prisma.siteInstance.update({
    where: { id: siteId },
    data: { customData: customData as Prisma.InputJsonValue },
  });

  return buildSiteDetail(updated, site.template);
}

/**
 * Publish a site: `PREVIEW` -> `LIVE`, optionally moving it to a chosen
 * public slug (Phase 6). Re-publishing a live site is idempotent and may
 * only change the slug; expired/suspended sites cannot be published.
 */
export async function publishSite(
  siteId: string,
  ownerId: string,
  slug?: string,
): Promise<SiteDetail> {
  const site = await prisma.siteInstance.findFirst({
    where: { id: siteId, ownerId },
    include: { template: true },
  });

  if (site === null) {
    throw httpError.notFound("No site exists with that id.");
  }
  if (site.status === "EXPIRED" || site.status === "SUSPENDED") {
    throw httpError.conflict("This site cannot be published in its current state.");
  }
  // Generated previews own the `preview-` namespace; a public slug must not
  // masquerade as one (or collide with the generator's output later).
  if (slug !== undefined && slug.startsWith("preview-")) {
    throw httpError.badRequest("A public slug cannot start with 'preview-'.");
  }

  const slugChanged = slug !== undefined && slug !== site.slug;
  try {
    const updated = await prisma.siteInstance.update({
      where: { id: siteId },
      data: { status: "LIVE", ...(slugChanged ? { slug } : {}) },
    });
    return buildSiteDetail(updated, site.template);
  } catch (error) {
    const isUniqueCollision =
      error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
    if (isUniqueCollision) {
      throw httpError.conflict(`The slug '${slug}' is already taken.`);
    }
    throw error;
  }
}

/** Roll a live site back to `PREVIEW` — the reverse of `publishSite`. */
export async function unpublishSite(siteId: string, ownerId: string): Promise<SiteDetail> {
  const site = await prisma.siteInstance.findFirst({
    where: { id: siteId, ownerId },
    include: { template: true },
  });

  if (site === null) {
    throw httpError.notFound("No site exists with that id.");
  }
  if (site.status === "EXPIRED" || site.status === "SUSPENDED") {
    throw httpError.conflict("This site's status cannot be changed.");
  }

  const updated = await prisma.siteInstance.update({
    where: { id: siteId },
    data: { status: "PREVIEW" },
  });
  return buildSiteDetail(updated, site.template);
}
