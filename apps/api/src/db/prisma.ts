/**
 * Shared Prisma client.
 *
 * Instantiated lazily by Prisma itself, so importing this module never opens
 * a database connection — the connection is only attempted on the first query.
 * That is what lets `GET /api/v1/health` report `DB_UNAVAILABLE` instead of
 * crashing the process at boot.
 */

import { PrismaClient } from "@prisma/client";

const createPrismaClient = (): PrismaClient => new PrismaClient();

type PrismaSingleton = ReturnType<typeof createPrismaClient>;

/**
 * Reuse a single client across Next/webpack hot reloads and `tsx --watch`
 * restarts. In production every import shares this instance anyway.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaSingleton };

export const prisma: PrismaSingleton = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
