/**
 * Global site settings service (Phase 13).
 *
 * Reads all `SiteSetting` rows and safely merges each key over
 * `DEFAULT_SITE_SETTINGS` so every key is always present in `PublicSiteSettings`.
 */

import { Prisma } from "@prisma/client";
import {
  SITE_SETTING_KEYS,
  type PublicSiteSettings,
  type SiteSettingKey,
} from "@mintlaunch/shared";
import { prisma } from "../../db/prisma";
import { DEFAULT_SITE_SETTINGS } from "./settings.defaults";
import {
  addonsSettingsSchema,
  brandSettingsSchema,
  contactSettingsSchema,
  ctaSettingsSchema,
  heroSettingsSchema,
  integrationsSettingsSchema,
  parseSettingValue,
  paymentSettingsSchema,
} from "./settings.schemas";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function mergeKey<T>(
  defaults: T,
  stored: unknown,
  parse: (val: unknown) => T,
): T {
  if (!isRecord(stored)) {
    return defaults;
  }
  try {
    return parse({ ...defaults, ...stored });
  } catch {
    return defaults;
  }
}

export interface AdminSiteSettingsPayload {
  settings: PublicSiteSettings;
  updatedAt: Record<SiteSettingKey, string | null>;
}

export async function getAdminSettings(): Promise<AdminSiteSettingsPayload> {
  const rows = await prisma.siteSetting.findMany();
  const byKey = new Map<string, { value: unknown; updatedAt: Date }>();
  for (const row of rows) {
    byKey.set(row.key, { value: row.value, updatedAt: row.updatedAt });
  }

  const settings: PublicSiteSettings = {
    brand: mergeKey(DEFAULT_SITE_SETTINGS.brand, byKey.get("brand")?.value, (v) =>
      brandSettingsSchema.parse(v),
    ),
    hero: mergeKey(DEFAULT_SITE_SETTINGS.hero, byKey.get("hero")?.value, (v) =>
      heroSettingsSchema.parse(v),
    ),
    contact: mergeKey(DEFAULT_SITE_SETTINGS.contact, byKey.get("contact")?.value, (v) =>
      contactSettingsSchema.parse(v),
    ),
    payment: mergeKey(DEFAULT_SITE_SETTINGS.payment, byKey.get("payment")?.value, (v) =>
      paymentSettingsSchema.parse(v),
    ),
    cta: mergeKey(DEFAULT_SITE_SETTINGS.cta, byKey.get("cta")?.value, (v) =>
      ctaSettingsSchema.parse(v),
    ),
    addons: mergeKey(DEFAULT_SITE_SETTINGS.addons, byKey.get("addons")?.value, (v) =>
      addonsSettingsSchema.parse(v),
    ),
    integrations: mergeKey(
      DEFAULT_SITE_SETTINGS.integrations,
      byKey.get("integrations")?.value,
      (v) => integrationsSettingsSchema.parse(v),
    ),
  };

  const updatedAt: Record<SiteSettingKey, string | null> = {
    brand: null,
    hero: null,
    contact: null,
    payment: null,
    cta: null,
    addons: null,
    integrations: null,
  };
  for (const key of SITE_SETTING_KEYS) {
    const entry = byKey.get(key);
    updatedAt[key] = entry ? entry.updatedAt.toISOString() : null;
  }

  return { settings, updatedAt };
}

export async function getPublicSettings(): Promise<PublicSiteSettings> {
  const { settings } = await getAdminSettings();
  return settings;
}

export async function updateSetting(
  key: SiteSettingKey,
  rawValue: unknown,
  adminUserId: string,
): Promise<{ key: SiteSettingKey; value: unknown; updatedAt: string }> {
  const parsed = parseSettingValue(key, rawValue);
  const jsonValue = parsed as Prisma.InputJsonValue;

  const saved = await prisma.siteSetting.upsert({
    where: { key },
    create: {
      key,
      value: jsonValue,
      updatedById: adminUserId,
    },
    update: {
      value: jsonValue,
      updatedById: adminUserId,
    },
  });

  return {
    key,
    value: saved.value,
    updatedAt: saved.updatedAt.toISOString(),
  };
}
