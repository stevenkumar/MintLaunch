/**
 * Lead capture product logic (docs/AGENTS.md §2: `modules/` — knows about
 * MintLaunch's `LaunchLead` and `SiteInstance` models).
 *
 * Public, unauthenticated capture: a lead can only be attached to a site that
 * exists and is publicly visible (PREVIEW or LIVE), so the endpoint cannot be
 * used to probe for suspended/expired sites or to write to arbitrary rows.
 */

import type { LeadInboxItem, LeadReceipt, LeadStatus } from "@mintlaunch/shared";
import { prisma } from "../../db/prisma";
import { httpError } from "../../core/utils/response";

/** Lead rows are always shown with their site's slug and template name. */
const inboxInclude = {
  site: { select: { slug: true, template: { select: { name: true } } } },
} as const;

type InboxLead = {
  id: string;
  siteId: string;
  name: string;
  email: string;
  phone: string | null;
  message: string | null;
  source: string | null;
  status: LeadStatus;
  createdAt: Date;
  updatedAt: Date;
  site: { slug: string; template: { name: string } };
};

function toInboxItem(lead: InboxLead): LeadInboxItem {
  return {
    id: lead.id,
    siteId: lead.siteId,
    siteSlug: lead.site.slug,
    templateName: lead.site.template.name,
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    message: lead.message,
    source: lead.source,
    status: lead.status,
    createdAt: lead.createdAt.toISOString(),
    updatedAt: lead.updatedAt.toISOString(),
  };
}

export interface CreateLeadInput {
  siteSlug: string;
  name: string;
  email: string;
  phone?: string | undefined;
  message?: string | undefined;
  source?: string | undefined;
}

export async function createLead(input: CreateLeadInput): Promise<LeadReceipt> {
  const site = await prisma.siteInstance.findUnique({
    where: { slug: input.siteSlug },
    select: { id: true, status: true },
  });

  if (site === null || (site.status !== "PREVIEW" && site.status !== "LIVE")) {
    throw httpError.notFound(`No site exists with slug '${input.siteSlug}'.`);
  }

  const lead = await prisma.launchLead.create({
    data: {
      siteId: site.id,
      name: input.name,
      email: input.email,
      phone: input.phone ?? null,
      message: input.message ?? null,
      source: input.source ?? null,
      status: "NEW",
    },
  });

  return {
    id: lead.id,
    siteSlug: input.siteSlug,
    status: lead.status,
    createdAt: lead.createdAt.toISOString(),
  };
}

/**
 * The owner's lead inbox, newest first. The `site: { ownerId }` filter scopes
 * every row to the caller's own sites, so a foreign `siteId` narrows the list
 * to empty instead of leaking another owner's leads.
 */
export async function listLeadsForOwner(
  ownerId: string,
  options: { siteId?: string | undefined } = {},
): Promise<LeadInboxItem[]> {
  const leads = await prisma.launchLead.findMany({
    where: {
      ...(options.siteId !== undefined ? { siteId: options.siteId } : {}),
      site: { ownerId },
    },
    include: inboxInclude,
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return leads.map(toInboxItem);
}

/** Move one of the caller's leads through the pipeline (NEW -> ... -> CLOSED). */
export async function updateLeadStatus(
  leadId: string,
  ownerId: string,
  status: LeadStatus,
): Promise<LeadInboxItem> {
  // Ownership is part of the lookup: a lead that is not the caller's is
  // indistinguishable from one that does not exist (no existence leak).
  const existing = await prisma.launchLead.findFirst({
    where: { id: leadId, site: { ownerId } },
    select: { id: true },
  });

  if (existing === null) {
    throw httpError.notFound("No lead exists with that id.");
  }

  const updated = await prisma.launchLead.update({
    where: { id: leadId },
    data: { status },
    include: inboxInclude,
  });

  return toInboxItem(updated);
}
