import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

function createClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is missing from .env");
  const adapter = new PrismaPg({
    connectionString,
    // Opening a connection is slow, so keep it for 4 minutes.
    idleTimeoutMillis: 240_000,
    keepAlive: true,
  });
  return new PrismaClient({ adapter });
}

// Reuse one connection while the development server reloads files.
const globalForDb = globalThis as unknown as { db?: PrismaClient };
export const db = globalForDb.db ?? createClient();
if (process.env.NODE_ENV !== "production") globalForDb.db = db;
