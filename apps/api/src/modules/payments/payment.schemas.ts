import { z } from "zod";

export const createRazorpayOrderSchema = z.object({
  siteSlug: z.string().trim().min(1).max(120),
  templateId: z.string().trim().min(1).max(80),
  addonIds: z.array(z.string().trim().min(1).max(60)).max(20).default([]),
  currency: z.enum(["INR", "USD"]).default("INR"),
});

export const verifyRazorpayPaymentSchema = z.object({
  siteSlug: z.string().trim().min(1).max(120),
  templateName: z.string().trim().min(1).max(120),
  name: z.string().trim().min(1, "Name is required.").max(120),
  email: z.string().trim().toLowerCase().email().max(254),
  phone: z.string().trim().max(30).optional(),
  domain: z.string().trim().max(120).optional(),
  notes: z.string().trim().max(1000).optional(),
  currency: z.enum(["INR", "USD"]).default("INR"),
  amountLabel: z.string().trim().max(60).optional(),
  addonLabels: z.array(z.string().trim().max(100)).max(20).default([]),
  razorpay_order_id: z.string().trim().min(1).max(120),
  razorpay_payment_id: z.string().trim().min(1).max(120),
  razorpay_signature: z.string().trim().min(1).max(256),
});

export type CreateRazorpayOrderInput = z.infer<typeof createRazorpayOrderSchema>;
export type VerifyRazorpayPaymentInput = z.infer<typeof verifyRazorpayPaymentSchema>;
