/**
 * Multi-provider email dispatch (`console` | `smtp` | `resend` | `webhook`).
 *
 * Strictly `core/` infrastructure (docs/AGENTS.md §2): knows nothing about
 * MintLaunch domain models (`LaunchLead`, `SiteInstance`, `Template`).
 */

import nodemailer, { type Transporter } from "nodemailer";
import { env } from "../../env";
import { logger } from "../utils/logger";
import { withTimeout } from "../utils/withTimeout";
import type { EmailPayload, NotifyResult } from "./types";

const HTTP_TIMEOUT_MS = 5000;

let cachedSmtpTransporter: Transporter | null = null;

function getSmtpTransporter(): Transporter | null {
  if (env.SMTP_USER === undefined || env.SMTP_PASS === undefined) {
    return null;
  }
  if (cachedSmtpTransporter === null) {
    cachedSmtpTransporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE === "true",
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  }
  return cachedSmtpTransporter;
}

async function sendViaSmtp(payload: EmailPayload): Promise<NotifyResult> {
  const transporter = getSmtpTransporter();
  if (transporter === null) {
    logger.warn("notify skipped: SMTP credentials missing", { provider: "smtp" });
    return { sent: false, provider: "smtp", reason: "SMTP credentials missing" };
  }

  await withTimeout(
    transporter.sendMail({
      from: env.NOTIFY_FROM_EMAIL,
      to: payload.to.join(", "),
      subject: payload.subject,
      text: payload.text,
      html: payload.html,
      ...(payload.replyTo !== undefined ? { replyTo: payload.replyTo } : {}),
    }),
    HTTP_TIMEOUT_MS,
    "SMTP send timed out",
  );

  return { sent: true, provider: "smtp" };
}

async function sendViaResend(payload: EmailPayload): Promise<NotifyResult> {
  if (env.RESEND_API_KEY === undefined) {
    logger.warn("notify skipped: RESEND_API_KEY missing", { provider: "resend" });
    return { sent: false, provider: "resend", reason: "RESEND_API_KEY missing" };
  }

  const response = await withTimeout(
    fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${env.RESEND_API_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from: env.NOTIFY_FROM_EMAIL,
        to: payload.to,
        subject: payload.subject,
        text: payload.text,
        html: payload.html,
        ...(payload.replyTo !== undefined ? { reply_to: payload.replyTo } : {}),
      }),
    }),
    HTTP_TIMEOUT_MS,
    "Resend API request timed out",
  );

  if (!response.ok) {
    const bodyText = await response.text().catch(() => "");
    logger.warn("resend notification failed", { status: response.status, body: bodyText.slice(0, 200) });
    return { sent: false, provider: "resend", reason: `Resend HTTP ${response.status}` };
  }

  return { sent: true, provider: "resend" };
}

async function sendViaWebhook(payload: EmailPayload): Promise<NotifyResult> {
  if (env.NOTIFY_WEBHOOK_URL === undefined) {
    logger.warn("notify skipped: NOTIFY_WEBHOOK_URL missing", { provider: "webhook" });
    return { sent: false, provider: "webhook", reason: "NOTIFY_WEBHOOK_URL missing" };
  }

  const response = await withTimeout(
    fetch(env.NOTIFY_WEBHOOK_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        from: env.NOTIFY_FROM_EMAIL,
        ...payload,
        timestamp: new Date().toISOString(),
      }),
    }),
    HTTP_TIMEOUT_MS,
    "Webhook notification timed out",
  );

  if (!response.ok) {
    logger.warn("webhook notification failed", { status: response.status });
    return { sent: false, provider: "webhook", reason: `Webhook HTTP ${response.status}` };
  }

  return { sent: true, provider: "webhook" };
}

/**
 * Dispatch an email notification via the configured `NOTIFY_PROVIDER`.
 * Never throws on missing credentials; callers should still wrap in `catch`
 * if invoked fire-and-forget.
 */
export async function sendEmail(payload: EmailPayload): Promise<NotifyResult> {
  if (payload.to.length === 0) {
    return { sent: false, provider: env.NOTIFY_PROVIDER, reason: "No recipients" };
  }

  switch (env.NOTIFY_PROVIDER) {
    case "console":
      logger.info("notify.console email", {
        provider: "console",
        to: payload.to,
        subject: payload.subject,
        replyTo: payload.replyTo ?? null,
        preview: payload.text.slice(0, 240),
      });
      return { sent: true, provider: "console" };
    case "smtp":
      return sendViaSmtp(payload);
    case "resend":
      return sendViaResend(payload);
    case "webhook":
      return sendViaWebhook(payload);
  }
}
