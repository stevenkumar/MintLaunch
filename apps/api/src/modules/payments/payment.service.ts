/**
 * Razorpay Test/Live Mode checkout service (Phase 22).
 *
 * Always recomputes the order total server-side from Prisma `Template` +
 * `SiteSetting.addons` — client-supplied prices are never trusted.
 */

import crypto from "node:crypto";
import { ERROR_CODES, type LeadReceipt } from "@mintlaunch/shared";
import { prisma } from "../../db/prisma";
import { env } from "../../env";
import { logger } from "../../core/utils/logger";
import { AppError, httpError } from "../../core/utils/response";
import { notifyNewLead } from "../leads/lead.notify";
import { getPublicSettings } from "../settings/settings.service";
import type {
  CreateRazorpayOrderInput,
  VerifyRazorpayPaymentInput,
} from "./payment.schemas";

export interface RazorpayOrderResult {
  orderId: string;
  amount: number;
  currency: "INR" | "USD";
  keyId: string;
}

export async function createRazorpayOrder(
  input: CreateRazorpayOrderInput,
): Promise<RazorpayOrderResult> {
  const settings = await getPublicSettings();
  if (!settings.integrations.razorpayEnabled) {
    throw httpError.forbidden("Online Razorpay checkout is currently disabled.");
  }

  const keyId = settings.integrations.razorpayKeyId.trim() || env.RAZORPAY_KEY_ID;
  if (!keyId || !env.RAZORPAY_KEY_SECRET) {
    throw new AppError(
      ERROR_CODES.SERVICE_UNAVAILABLE,
      "Razorpay checkout is not configured on this server.",
      503,
    );
  }

  const template = await prisma.template.findUnique({
    where: { id: input.templateId },
    select: { id: true, name: true, basePriceInr: true, basePriceUsd: true, isActive: true },
  });

  if (!template) {
    throw httpError.notFound("Template not found.");
  }

  const basePrice = Number(
    input.currency === "INR" ? template.basePriceInr : template.basePriceUsd,
  );
  const selectedAddons = settings.addons.items.filter(
    (addon) => addon.enabled && input.addonIds.includes(addon.id),
  );
  const addonsTotal = selectedAddons.reduce(
    (sum, addon) => sum + (input.currency === "INR" ? addon.priceInr : addon.priceUsd),
    0,
  );

  const totalUnits = (Number.isFinite(basePrice) && basePrice > 0 ? basePrice : 0) + addonsTotal;
  const amountSubunits = Math.round(totalUnits * 100);
  if (amountSubunits < 100) {
    throw httpError.badRequest("Computed order total must be at least 1.00 unit.");
  }

  const basicAuth = Buffer.from(`${keyId}:${env.RAZORPAY_KEY_SECRET}`).toString(
    "base64",
  );

  let response: Response;
  try {
    response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        authorization: `Basic ${basicAuth}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        amount: amountSubunits,
        currency: input.currency,
        receipt: `ml_${input.siteSlug.slice(0, 28)}_${Date.now()}`,
        notes: {
          siteSlug: input.siteSlug,
          templateId: template.id,
          addons: selectedAddons.map((a) => a.id).join(","),
        },
      }),
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    throw new AppError(
      ERROR_CODES.SERVICE_UNAVAILABLE,
      "Could not reach Razorpay to create order.",
      503,
    );
  }

  if (!response.ok) {
    throw new AppError(
      ERROR_CODES.SERVICE_UNAVAILABLE,
      "Razorpay rejected order creation. Check API keys and currency.",
      502,
    );
  }

  const raw: unknown = await response.json();
  const payload = typeof raw === "object" && raw !== null ? (raw as { id?: unknown; amount?: unknown }) : {};
  if (typeof payload.id !== "string") {
    throw new AppError(ERROR_CODES.INTERNAL_ERROR, "Invalid Razorpay order response.", 502);
  }

  return {
    orderId: payload.id,
    amount: typeof payload.amount === "number" ? payload.amount : amountSubunits,
    currency: input.currency,
    keyId,
  };
}

export async function verifyRazorpayPayment(
  input: VerifyRazorpayPaymentInput,
): Promise<{ receipt: LeadReceipt; paymentId: string; orderId: string }> {
  if (!env.RAZORPAY_KEY_SECRET) {
    throw new AppError(
      ERROR_CODES.SERVICE_UNAVAILABLE,
      "Razorpay checkout is not configured on this server.",
      503,
    );
  }

  const expected = crypto
    .createHmac("sha256", env.RAZORPAY_KEY_SECRET)
    .update(`${input.razorpay_order_id}|${input.razorpay_payment_id}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const receivedBuf = Buffer.from(input.razorpay_signature, "utf8");
  if (
    expectedBuf.length !== receivedBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, receivedBuf)
  ) {
    throw httpError.badRequest("Invalid Razorpay payment signature.");
  }

  const site = await prisma.siteInstance.findUnique({
    where: { slug: input.siteSlug },
    select: {
      id: true,
      slug: true,
      template: { select: { name: true } },
      owner: { select: { email: true } },
    },
  });

  if (!site) {
    throw httpError.notFound(`No site exists with slug '${input.siteSlug}'.`);
  }

  const messageLines = [
    `[RAZORPAY_PAID]`,
    `Template: ${input.templateName}`,
    `Site Slug: /${site.slug}`,
    `Order ID: ${input.razorpay_order_id}`,
    `Payment ID: ${input.razorpay_payment_id}`,
    `Currency: ${input.currency}`,
    ...(input.amountLabel ? [`Paid Total: ${input.amountLabel}`] : []),
    ...(input.addonLabels.length > 0 ? [`Add-ons: ${input.addonLabels.join(", ")}`] : []),
    `Preferred Domain: ${input.domain?.trim() || "Not specified"}`,
    ...(input.notes?.trim() ? [`Notes: ${input.notes.trim()}`] : []),
  ];

  const lead = await prisma.launchLead.create({
    data: {
      siteId: site.id,
      name: input.name,
      email: input.email,
      phone: input.phone?.trim() || null,
      source: "RAZORPAY_PAID",
      message: messageLines.join("\n"),
      status: "NEW",
    },
  });

  void notifyNewLead({
    lead,
    site: {
      slug: site.slug,
      templateName: site.template.name,
      owner: site.owner,
    },
  }).catch((error: unknown) => {
    logger.warn("razorpay lead notification failed", {
      leadId: lead.id,
      reason: error instanceof Error ? error.message : String(error),
    });
  });

  return {
    receipt: {
      id: lead.id,
      siteSlug: site.slug,
      status: lead.status,
      createdAt: lead.createdAt.toISOString(),
    },
    paymentId: input.razorpay_payment_id,
    orderId: input.razorpay_order_id,
  };
}
