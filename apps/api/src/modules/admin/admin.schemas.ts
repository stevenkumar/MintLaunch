import { LEAD_STATUSES } from "@mintlaunch/shared";
import { z } from "zod";

export const adminIdParamSchema = z.object({
  id: z.string().trim().min(1),
});

export const adminUpdateTemplateSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  description: z.string().trim().min(1).max(600).optional(),
  basePriceUsd: z.coerce.number().min(0).max(999999).optional(),
  basePriceInr: z.coerce.number().min(0).max(99999999).optional(),
  isActive: z.boolean().optional(),
  thumbnailUrl: z.string().trim().max(2048).nullable().optional(),
  videoUrl: z.string().trim().max(2048).nullable().optional(),
});

export const adminListLeadsQuerySchema = z.object({
  status: z.enum(LEAD_STATUSES).optional(),
});

export const adminUpdateLeadSchema = z.object({
  status: z.enum(LEAD_STATUSES),
});
