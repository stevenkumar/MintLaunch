/**
 * Generic notification contracts (docs/AGENTS.md §2: `core/`, reusable
 * infrastructure — strictly MintLaunch-agnostic).
 */

export interface EmailPayload {
  to: string[];
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}

export interface NotifyResult {
  sent: boolean;
  provider: string;
  reason?: string;
}
