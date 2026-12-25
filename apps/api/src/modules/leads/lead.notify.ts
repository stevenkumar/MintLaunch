/**
 * MintLaunch lead notification formatter & dispatcher
 * (docs/AGENTS.md §2: `modules/leads/` — knows about `LaunchLead` and
 * `SiteInstance`, and delegates transport to `core/notify`).
 */

import type { LeadStatus } from "@mintlaunch/shared";
import { escapeHtml, sendEmail } from "../../core/notify";
import { logger } from "../../core/utils/logger";
import { env } from "../../env";

export interface LeadNotificationInput {
  lead: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    message: string | null;
    source: string | null;
    status: LeadStatus;
    createdAt: Date;
  };
  site: {
    slug: string;
    templateName: string;
    owner: { email: string } | null;
  };
}

function collectRecipients(ownerEmail: string | undefined, adminEmail: string | undefined): string[] {
  const unique = new Set<string>();
  for (const candidate of [ownerEmail, adminEmail]) {
    if (typeof candidate === "string" && candidate.trim().length > 0) {
      unique.add(candidate.trim().toLowerCase());
    }
  }
  return [...unique];
}

export async function notifyNewLead({ lead, site }: LeadNotificationInput): Promise<void> {
  const to = collectRecipients(site.owner?.email, env.NOTIFY_ADMIN_EMAIL);
  if (to.length === 0) {
    logger.debug("lead notification skipped: no recipients configured", { leadId: lead.id });
    return;
  }

  const dashboardUrl = `${env.PUBLIC_WEB_URL.replace(/\/+$/, "")}/dashboard`;
  const timestamp = lead.createdAt.toISOString();
  const subject = `New lead on ${site.templateName} (/${site.slug}) — ${lead.name}`;

  const textLines = [
    `New lead received on MintLaunch`,
    ``,
    `Site: ${site.templateName} (/${site.slug})`,
    `Name: ${lead.name}`,
    `Email: ${lead.email}`,
    ...(lead.phone !== null && lead.phone.length > 0 ? [`Phone: ${lead.phone}`] : []),
    `Status: ${lead.status}`,
    ...(lead.source !== null && lead.source.length > 0 ? [`Source: ${lead.source}`] : []),
    `Received: ${timestamp}`,
    ``,
    `Message:`,
    lead.message !== null && lead.message.length > 0 ? lead.message : "(No message provided)",
    ``,
    `Open dashboard: ${dashboardUrl}`,
  ];

  const safeSiteName = escapeHtml(site.templateName);
  const safeSlug = escapeHtml(site.slug);
  const safeName = escapeHtml(lead.name);
  const safeEmail = escapeHtml(lead.email);
  const safePhone = lead.phone !== null && lead.phone.length > 0 ? escapeHtml(lead.phone) : null;
  const safeMessage =
    lead.message !== null && lead.message.length > 0
      ? escapeHtml(lead.message).replace(/\n/g, "<br />")
      : "<em>No message provided</em>";
  const safeSource = lead.source !== null && lead.source.length > 0 ? escapeHtml(lead.source) : "Direct";
  const safeStatus = escapeHtml(lead.status);
  const safeDashboardUrl = escapeHtml(dashboardUrl);

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#09090b;color:#fafafa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#111113;border:1px solid #27272a;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="padding:20px 24px;border-bottom:1px solid #27272a;">
          <span style="display:inline-block;padding:4px 10px;border-radius:999px;background:rgba(16,185,129,0.14);color:#10b981;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">
            New Lead · ${safeStatus}
          </span>
          <h1 style="margin:12px 0 4px;font-size:20px;line-height:1.3;color:#fafafa;">
            ${safeName}
          </h1>
          <p style="margin:0;font-size:13px;color:#a1a1aa;">
            Submitted on <strong style="color:#fafafa;">${safeSiteName}</strong> (/${safeSlug})
          </p>
        </td>
      </tr>
      <tr>
        <td style="padding:20px 24px;font-size:14px;line-height:1.6;">
          <p style="margin:0 0 8px;"><strong style="color:#a1a1aa;">Email:</strong> <a href="mailto:${safeEmail}" style="color:#10b981;text-decoration:none;">${safeEmail}</a></p>
          ${safePhone !== null ? `<p style="margin:0 0 8px;"><strong style="color:#a1a1aa;">Phone:</strong> ${safePhone}</p>` : ""}
          <p style="margin:0 0 8px;"><strong style="color:#a1a1aa;">Source:</strong> ${safeSource}</p>
          <p style="margin:0 0 16px;"><strong style="color:#a1a1aa;">Timestamp:</strong> ${escapeHtml(timestamp)}</p>
          <div style="padding:14px;border-radius:8px;background:#09090b;border:1px solid #27272a;color:#e4e4e7;">
            ${safeMessage}
          </div>
          <p style="margin:20px 0 0;">
            <a href="${safeDashboardUrl}" style="display:inline-block;padding:10px 18px;border-radius:8px;background:#10b981;color:#09090b;font-size:13px;font-weight:700;text-decoration:none;">
              Open Leads Inbox →
            </a>
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  await sendEmail({
    to,
    subject,
    text: textLines.join("\n"),
    html,
    replyTo: lead.email,
  });
}
