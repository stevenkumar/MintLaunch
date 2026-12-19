/**
 * Template catalogue product logic (docs/AGENTS.md §2: `modules/` — knows
 * about MintLaunch's `Template` model).
 *
 * The catalogue is public and read-only: only `isActive` templates are ever
 * returned, and inactive ones are indistinguishable from missing ones.
 */

import { Prisma } from "@prisma/client";
import {
  TEMPLATE_CATEGORIES,
  isTemplateCategory,
  type TemplateCategory,
  type TemplateDetail,
  type TemplateListResult,
  type TemplateSummary,
} from "@mintlaunch/shared";
import { prisma } from "../../db/prisma";
import { httpError } from "../../core/utils/response";

const summarySelect = {
  id: true,
  slug: true,
  name: true,
  category: true,
  description: true,
  videoUrl: true,
  thumbnailUrl: true,
  basePriceUsd: true,
  basePriceInr: true,
} as const;

type TemplateRow = Prisma.TemplateGetPayload<{ select: typeof summarySelect }>;

/** Prisma Decimal -> plain string so JSON never carries a float. */
function toSummary(row: TemplateRow): TemplateSummary {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    description: row.description,
    videoUrl: row.videoUrl,
    thumbnailUrl: row.thumbnailUrl,
    basePriceUsd: row.basePriceUsd.toString(),
    basePriceInr: row.basePriceInr.toString(),
  };
}

export interface ListTemplatesQuery {
  category?: string;
  limit: number;
  offset: number;
}

export async function listTemplates(query: ListTemplatesQuery): Promise<TemplateListResult> {
  let category: TemplateCategory | undefined;

  if (query.category !== undefined) {
    // Narrowing step: Zod proved it is a string, this proves it is a category.
    if (!isTemplateCategory(query.category)) {
      throw httpError.validation("Invalid category filter.", [
        {
          path: "query.category",
          message: `category must be one of: ${TEMPLATE_CATEGORIES.join(", ")}`,
        },
      ]);
    }
    category = query.category;
  }

  const where: Prisma.TemplateWhereInput = {
    isActive: true,
    ...(category !== undefined ? { category } : {}),
  };

  const [rows, total] = await Promise.all([
    prisma.template.findMany({
      where,
      orderBy: [{ category: "asc" }, { createdAt: "asc" }],
      take: query.limit,
      skip: query.offset,
      select: summarySelect,
    }),
    prisma.template.count({ where }),
  ]);

  return {
    items: rows.map(toSummary),
    total,
    limit: query.limit,
    offset: query.offset,
    hasMore: query.offset + rows.length < total,
  };
}

export async function getTemplateBySlug(slug: string): Promise<TemplateDetail> {
  const template = await prisma.template.findUnique({ where: { slug } });

  // Inactive templates are deliberately indistinguishable from missing ones —
  // unpublished catalogue entries must not leak through the public API.
  if (template === null || !template.isActive) {
    throw httpError.notFound(`No template exists with slug '${slug}'.`);
  }

  return {
    ...toSummary({
      id: template.id,
      slug: template.slug,
      name: template.name,
      category: template.category,
      description: template.description,
      videoUrl: template.videoUrl,
      thumbnailUrl: template.thumbnailUrl,
      basePriceUsd: template.basePriceUsd,
      basePriceInr: template.basePriceInr,
    }),
    componentKey: template.componentKey,
    fieldsSchema: template.fieldsSchema,
    defaultData: template.defaultData,
    isActive: template.isActive,
    createdAt: template.createdAt.toISOString(),
    updatedAt: template.updatedAt.toISOString(),
  };
}
