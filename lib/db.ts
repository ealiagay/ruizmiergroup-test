import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const database = globalThis as typeof globalThis & { prisma?: PrismaClient };
let client =
  process.env.NODE_ENV === "development" ? database.prisma : undefined;

export function getDb() {
  if (client) return client;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("Falta DATABASE_URL");

  client = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  if (process.env.NODE_ENV === "development") database.prisma = client;
  return client;
}
