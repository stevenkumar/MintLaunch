/**
 * One-off sweep (Phase 9.1): clear seeded image paths that point at files
 * which were never shipped (`/templates/**.png`), so previews render the
 * highlighted "image goes here" slots instead of broken <img> 404s.
 * Idempotent: a second run finds nothing to change.
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/** Recursively replace any string starting with "/templates/" with "". */
function clearPaths(value: unknown): { value: unknown; changed: boolean } {
  if (typeof value === "string") {
    return value.startsWith("/templates/")
      ? { value: "", changed: true }
      : { value, changed: false };
  }
  if (Array.isArray(value)) {
    let changed = false;
    const out = value.map((item) => {
      const r = clearPaths(item);
      changed ||= r.changed;
      return r.value;
    });
    return { value: out, changed };
  }
  if (value !== null && typeof value === "object") {
    let changed = false;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      const r = clearPaths(v);
      changed ||= r.changed;
      out[k] = r.value;
    }
    return { value: out, changed };
  }
  return { value, changed: false };
}

async function main(): Promise<void> {
  const sites = await prisma.siteInstance.findMany({ select: { id: true, slug: true, customData: true } });
  let updated = 0;
  for (const site of sites) {
    const { value, changed } = clearPaths(site.customData);
    if (changed) {
      await prisma.siteInstance.update({ where: { id: site.id }, data: { customData: value as object } });
      updated += 1;
      console.log(`cleared image paths in ${site.slug}`);
    }
  }
  console.log(`sweep done: ${updated} of ${sites.length} sites updated`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
