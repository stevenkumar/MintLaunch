/**
 * Runtime coercion helpers for template content (Phase 3).
 *
 * `SiteDetail.content` arrives as `unknown` (it is a Prisma `Json` column).
 * These helpers narrow it to usable primitives without ever reaching for
 * `any` (docs/AGENTS.md §3): each accessor returns a real type plus a
 * fallback, so a malformed or partial payload degrades instead of crashing
 * the preview.
 */

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Object view of a value — `{}` when it is not a plain object. */
export function rec(value: unknown): Record<string, unknown> {
  return isRecord(value) ? value : {};
}

/** Non-empty trimmed string, or `fallback`. */
export function txt(value: unknown, fallback = ""): string {
  return typeof value === "string" && value.trim().length > 0 ? value : fallback;
}

/** Boolean, or `fallback`. */
export function bool(value: unknown, fallback = false): boolean {
  return typeof value === "boolean" ? value : fallback;
}

/** Only the string members of an array — never a mixed bag. */
export function strList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

/** Only the object members of an array. */
export function recList(value: unknown): Record<string, unknown>[] {
  return Array.isArray(value) ? value.filter(isRecord) : [];
}
