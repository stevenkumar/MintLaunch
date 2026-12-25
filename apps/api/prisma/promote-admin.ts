/**
 * Safe CLI utility to promote an existing registered user to `SUPER_ADMIN`.
 *
 * Usage (from `apps/api`):
 *   npx tsx prisma/promote-admin.ts user@example.com
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const rawEmail = process.argv[2];
  if (typeof rawEmail !== "string" || rawEmail.trim().length === 0) {
    console.error("Usage: npx tsx prisma/promote-admin.ts <email>");
    process.exitCode = 1;
    return;
  }

  const email = rawEmail.trim().toLowerCase();
  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, role: true },
  });

  if (existing === null) {
    console.error(`No user found with email '${email}'. Register the account first, then re-run.`);
    process.exitCode = 1;
    return;
  }

  if (existing.role === "SUPER_ADMIN") {
    console.log(`User '${email}' is already SUPER_ADMIN (id=${existing.id}).`);
    return;
  }

  const updated = await prisma.user.update({
    where: { id: existing.id },
    data: { role: "SUPER_ADMIN" },
    select: { id: true, email: true, role: true },
  });

  console.log(`Promoted '${updated.email}' (id=${updated.id}) to ${updated.role}.`);
}

main()
  .catch((error: unknown) => {
    console.error("Promotion failed:", error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
