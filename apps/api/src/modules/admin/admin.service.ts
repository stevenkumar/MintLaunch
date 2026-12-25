/**
 * Super-Admin CMS service (Phase 13, `modules/admin/`).
 */

import type { Prisma } from "@prisma/client";
import type { AdminOverviewStats, LeadStatus } from "@mintlaunch/shared";
import { prisma } from "../../db/prisma";
import { httpError } from "../../core/utils/response";

export async function getOverviewStats(): Promise<AdminOverviewStats> {
  const [
    totalUsers,
    totalSites,
    previewSites,
    liveSites,
    totalLeads,
    newLeads,
    activeTemplates,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.siteInstance.count(),
    prisma.siteInstance.count({ where: { status: "PREVIEW" } }),
    prisma.siteInstance.count({ where: { status: "LIVE" } }),
    prisma.launchLead.count(),
    prisma.launchLead.count({ where: { status: "NEW" } }),
    prisma.template.count({ where: { isActive: true } }),
  ]);

  return {
    totalUsers,
    totalSites,
    previewSites,
    liveSites,
    totalLeads,
    newLeads,
    activeTemplates,
  };
}

export async function listAllTemplates() {
  const rows = await prisma.template.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      slug: true,
      name: true,
      category: true,
      description: true,
      componentKey: true,
      thumbnailUrl: true,
      videoUrl: true,
      basePriceUsd: true,
      basePriceInr: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { sites: true } },
    },
  });

  return rows.map((row) => ({
    ...row,
    basePriceUsd: row.basePriceUsd.toString(),
    basePriceInr: row.basePriceInr.toString(),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export interface AdminUpdateTemplateInput {
  name?: string | undefined;
  description?: string | undefined;
  basePriceUsd?: number | undefined;
  basePriceInr?: number | undefined;
  isActive?: boolean | undefined;
  thumbnailUrl?: string | null | undefined;
  videoUrl?: string | null | undefined;
}

export async function updateTemplate(id: string, input: AdminUpdateTemplateInput) {
  const existing = await prisma.template.findUnique({ where: { id }, select: { id: true } });
  if (existing === null) {
    throw httpError.notFound("No template exists with that id.");
  }

  const data: Prisma.TemplateUpdateInput = {};
  if (input.name !== undefined) data.name = input.name;
  if (input.description !== undefined) data.description = input.description;
  if (input.basePriceUsd !== undefined) data.basePriceUsd = input.basePriceUsd.toFixed(2);
  if (input.basePriceInr !== undefined) data.basePriceInr = input.basePriceInr.toFixed(2);
  if (input.isActive !== undefined) data.isActive = input.isActive;
  if (input.thumbnailUrl !== undefined) data.thumbnailUrl = input.thumbnailUrl;
  if (input.videoUrl !== undefined) data.videoUrl = input.videoUrl;

  const updated = await prisma.template.update({
    where: { id },
    data,
    select: {
      id: true,
      slug: true,
      name: true,
      category: true,
      description: true,
      componentKey: true,
      thumbnailUrl: true,
      videoUrl: true,
      basePriceUsd: true,
      basePriceInr: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { sites: true } },
    },
  });

  return {
    ...updated,
    basePriceUsd: updated.basePriceUsd.toString(),
    basePriceInr: updated.basePriceInr.toString(),
    createdAt: updated.createdAt.toISOString(),
    updatedAt: updated.updatedAt.toISOString(),
  };
}

export async function listAllLeads(status?: LeadStatus) {
  const leads = await prisma.launchLead.findMany({
    where: status !== undefined ? { status } : undefined,
    orderBy: { createdAt: "desc" },
    take: 500,
    include: {
      site: {
        select: {
          slug: true,
          template: { select: { name: true } },
          owner: { select: { email: true } },
        },
      },
    },
  });

  return leads.map((lead) => ({
    id: lead.id,
    siteId: lead.siteId,
    siteSlug: lead.site.slug,
    templateName: lead.site.template.name,
    ownerEmail: lead.site.owner?.email ?? null,
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    message: lead.message,
    source: lead.source,
    status: lead.status,
    createdAt: lead.createdAt.toISOString(),
    updatedAt: lead.updatedAt.toISOString(),
  }));
}

export async function updateLeadStatus(id: string, status: LeadStatus) {
  const existing = await prisma.launchLead.findUnique({ where: { id }, select: { id: true } });
  if (existing === null) {
    throw httpError.notFound("No lead exists with that id.");
  }

  const updated = await prisma.launchLead.update({
    where: { id },
    data: { status },
    include: {
      site: {
        select: {
          slug: true,
          template: { select: { name: true } },
          owner: { select: { email: true } },
        },
      },
    },
  });

  return {
    id: updated.id,
    siteId: updated.siteId,
    siteSlug: updated.site.slug,
    templateName: updated.site.template.name,
    ownerEmail: updated.site.owner?.email ?? null,
    name: updated.name,
    email: updated.email,
    phone: updated.phone,
    message: updated.message,
    source: updated.source,
    status: updated.status,
    createdAt: updated.createdAt.toISOString(),
    updatedAt: updated.updatedAt.toISOString(),
  };
}

export async function listAllSites() {
  const sites = await prisma.siteInstance.findMany({
    orderBy: { updatedAt: "desc" },
    take: 500,
    select: {
      id: true,
      slug: true,
      status: true,
      customDomain: true,
      createdAt: true,
      updatedAt: true,
      owner: { select: { id: true, name: true, email: true } },
      template: { select: { name: true, slug: true } },
      _count: { select: { leads: true } },
    },
  });

  return sites.map((site) => ({
    id: site.id,
    slug: site.slug,
    status: site.status,
    customDomain: site.customDomain,
    owner: site.owner,
    template: site.template,
    leadCount: site._count.leads,
    createdAt: site.createdAt.toISOString(),
    updatedAt: site.updatedAt.toISOString(),
  }));
}
