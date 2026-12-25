import { SITE_SETTING_KEYS, type SiteSettingKey } from "@mintlaunch/shared";
import { z } from "zod";

export const settingKeyParamSchema = z.object({
  key: z.enum(SITE_SETTING_KEYS),
});

export const brandSettingsSchema = z.object({
  name: z.string().trim().min(1).max(80),
  tagline: z.string().trim().max(200),
  logoUrl: z.string().trim().max(2048),
  announcement: z.string().trim().max(200),
});

export const heroSettingsSchema = z.object({
  eyebrow: z.string().trim().max(80),
  headline: z.string().trim().min(1).max(160),
  subtitle: z.string().trim().max(400),
  primaryCtaLabel: z.string().trim().min(1).max(40),
  secondaryCtaLabel: z.string().trim().max(40),
  heroImageUrl: z.string().trim().max(2048),
});

export const contactSettingsSchema = z.object({
  email: z.string().trim().max(254),
  phone: z.string().trim().max(40),
  whatsappNumber: z.string().trim().max(40),
  location: z.string().trim().max(120),
  twitterUrl: z.string().trim().max(2048),
  instagramUrl: z.string().trim().max(2048),
  linkedinUrl: z.string().trim().max(2048),
});

export const paymentSettingsSchema = z.object({
  currencyDefault: z.enum(["INR", "USD"]),
  upiId: z.string().trim().max(120),
  upiQrUrl: z.string().trim().max(2048),
  bankName: z.string().trim().max(120),
  accountHolder: z.string().trim().max(120),
  accountNumber: z.string().trim().max(60),
  ifscCode: z.string().trim().max(30),
  paymentNote: z.string().trim().max(300),
  checkoutEnabled: z.boolean(),
});

export const ctaSettingsSchema = z.object({
  headline: z.string().trim().min(1).max(160),
  subtitle: z.string().trim().max(400),
  buttonLabel: z.string().trim().min(1).max(50),
  footerNote: z.string().trim().max(200),
});

export const addonItemSchema = z.object({
  id: z.string().trim().min(1).max(60),
  label: z.string().trim().min(1).max(80),
  description: z.string().trim().max(200),
  priceInr: z.number().finite().min(0).max(500000),
  priceUsd: z.number().finite().min(0).max(10000),
  enabled: z.boolean(),
});

export const addonsSettingsSchema = z.object({
  items: z.array(addonItemSchema).max(20),
});

export const integrationsSettingsSchema = z.object({
  googleAuthEnabled: z.boolean(),
  googleClientId: z.string().trim().max(256),
  razorpayEnabled: z.boolean(),
  razorpayKeyId: z.string().trim().max(120),
  razorpayMode: z.enum(["test", "live"]),
});

export function parseSettingValue(key: SiteSettingKey, rawValue: unknown): unknown {
  switch (key) {
    case "brand":
      return brandSettingsSchema.parse(rawValue);
    case "hero":
      return heroSettingsSchema.parse(rawValue);
    case "contact":
      return contactSettingsSchema.parse(rawValue);
    case "payment":
      return paymentSettingsSchema.parse(rawValue);
    case "cta":
      return ctaSettingsSchema.parse(rawValue);
    case "addons":
      return addonsSettingsSchema.parse(rawValue);
    case "integrations":
      return integrationsSettingsSchema.parse(rawValue);
  }
}
