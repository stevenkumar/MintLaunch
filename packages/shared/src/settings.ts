/**
 * Global site settings & Super-Admin CMS contracts (Phase 13).
 *
 * Pure TypeScript (zero runtime dependencies, docs/AGENTS.md §3).
 */

export const SITE_SETTING_KEYS = [
  "brand",
  "hero",
  "contact",
  "payment",
  "cta",
  "addons",
  "integrations",
] as const;

export type SiteSettingKey = (typeof SITE_SETTING_KEYS)[number];

export interface BrandSettings {
  name: string;
  tagline: string;
  logoUrl: string;
  announcement: string;
}

export interface HeroSettings {
  eyebrow: string;
  headline: string;
  subtitle: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  heroImageUrl: string;
}

export interface ContactSettings {
  email: string;
  phone: string;
  whatsappNumber: string;
  location: string;
  twitterUrl: string;
  instagramUrl: string;
  linkedinUrl: string;
}

export interface PaymentSettings {
  currencyDefault: "INR" | "USD";
  upiId: string;
  upiQrUrl: string;
  bankName: string;
  accountHolder: string;
  accountNumber: string;
  ifscCode: string;
  paymentNote: string;
  checkoutEnabled: boolean;
}

export interface CtaSettings {
  headline: string;
  subtitle: string;
  buttonLabel: string;
  footerNote: string;
}

export interface AddonItem {
  id: string;
  label: string;
  description: string;
  priceInr: number;
  priceUsd: number;
  enabled: boolean;
}

export interface AddonsSettings {
  items: AddonItem[];
}

export interface IntegrationsSettings {
  googleAuthEnabled: boolean;
  googleClientId: string;
  razorpayEnabled: boolean;
  razorpayKeyId: string;
  razorpayMode: "test" | "live";
}

export interface AdminIntegrationsStatus {
  razorpaySecretConfigured: boolean;
  googleEnvClientIdConfigured: boolean;
  smtpConfigured: boolean;
  resendConfigured: boolean;
  notifyProvider: string;
}

export interface PublicSiteSettings {
  brand: BrandSettings;
  hero: HeroSettings;
  contact: ContactSettings;
  payment: PaymentSettings;
  cta: CtaSettings;
  addons: AddonsSettings;
  integrations: IntegrationsSettings;
}

export interface AdminOverviewStats {
  totalUsers: number;
  totalSites: number;
  previewSites: number;
  liveSites: number;
  totalLeads: number;
  newLeads: number;
  activeTemplates: number;
}
