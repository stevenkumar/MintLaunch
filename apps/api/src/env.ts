/**
 * Environment loading and validation (docs/AGENTS.md §7).
 *
 * Fails fast with a readable message instead of blowing up later inside a
 * request handler. `import "dotenv/config"` must run before this module is
 * evaluated — see the first line of `src/server.ts`.
 */

import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  API_HOST: z.string().min(1).default("0.0.0.0"),
  API_PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  DATABASE_URL: z.string().min(1, "DATABASE_URL must be set"),
  CORS_ORIGINS: z.string().default("http://localhost:3000"),

  // Auth (Phase 2A) — see docs/AGENTS.md §7 (fail fast, never log secrets).
  JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters"),
  JWT_ACCESS_TTL_SECONDS: z.coerce
    .number()
    .int()
    .min(60, "JWT_ACCESS_TTL_SECONDS must be at least 60")
    .max(86_400, "JWT_ACCESS_TTL_SECONDS must be at most 86400")
    .default(900),
  REFRESH_TOKEN_TTL_DAYS: z.coerce
    .number()
    .int()
    .min(1, "REFRESH_TOKEN_TTL_DAYS must be at least 1")
    .max(365, "REFRESH_TOKEN_TTL_DAYS must be at most 365")
    .default(30),

  // Media (Phase 7) — absolute base URL baked into stored asset URLs, so an
  // image uploaded on localhost:3000's origin still resolves to the API host.
  PUBLIC_API_URL: z
    .string()
    .url("PUBLIC_API_URL must be an absolute URL")
    .default("http://localhost:4000"),

  // Notifications (Phase 12) — multi-provider combo (console | smtp | resend | webhook).
  NOTIFY_PROVIDER: z.enum(["console", "smtp", "resend", "webhook"]).default("console"),
  NOTIFY_FROM_EMAIL: z.string().min(1).default("MintLaunch <onboarding@resend.dev>"),
  NOTIFY_ADMIN_EMAIL: z.preprocess(
    (v) => (v === "" ? undefined : v),
    z.string().email("NOTIFY_ADMIN_EMAIL must be a valid email").optional(),
  ),
  PUBLIC_WEB_URL: z
    .string()
    .url("PUBLIC_WEB_URL must be an absolute URL")
    .default("http://localhost:3000"),
  RESEND_API_KEY: z.preprocess((v) => (v === "" ? undefined : v), z.string().min(1).optional()),
  SMTP_HOST: z.string().min(1).default("smtp.gmail.com"),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: z.enum(["true", "false"]).default("false"),
  SMTP_USER: z.preprocess((v) => (v === "" ? undefined : v), z.string().min(1).optional()),
  SMTP_PASS: z.preprocess((v) => (v === "" ? undefined : v), z.string().min(1).optional()),
  NOTIFY_WEBHOOK_URL: z.preprocess(
    (v) => (v === "" ? undefined : v),
    z.string().url("NOTIFY_WEBHOOK_URL must be a valid URL").optional(),
  ),

  // Google Sign-In (Phase 22 — optional)
  GOOGLE_CLIENT_ID: z.preprocess(
    (v) => (v === "" ? undefined : v),
    z.string().min(1).optional(),
  ),

  // Razorpay Checkout (Phase 22 — optional)
  RAZORPAY_KEY_ID: z.preprocess(
    (v) => (v === "" ? undefined : v),
    z.string().min(1).optional(),
  ),
  RAZORPAY_KEY_SECRET: z.preprocess(
    (v) => (v === "" ? undefined : v),
    z.string().min(1).optional(),
  ),
});

export type AppEnv = z.infer<typeof envSchema>;

function loadEnv(): AppEnv {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    const lines = result.error.issues.map((issue) => {
      const path = issue.path.length > 0 ? issue.path.join(".") : "(root)";
      return `  - ${path}: ${issue.message}`;
    });

    throw new Error(
      `Invalid environment configuration.\n` +
        `Copy apps/api/.env.example to apps/api/.env and fill it in.\n${lines.join("\n")}`,
    );
  }

  return result.data;
}

export const env: AppEnv = loadEnv();

/** Parsed, trimmed CORS allow-list derived from `CORS_ORIGINS`. */
export const corsOrigins: readonly string[] = Object.freeze(
  env.CORS_ORIGINS.split(",")
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0),
);

export const isProduction: boolean = env.NODE_ENV === "production";
