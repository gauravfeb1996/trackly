import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import type { Contract } from "@/prisma/schema.d";
import contractJson from "@/prisma/schema.json" with { type: "json" };

export const contract = contractFromJson<Contract>(contractJson);

function createDbClient() {
  return postgres({
    contract,
    url: process.env.DATABASE_URL_POOLED ?? process.env.DATABASE_URL,
  });
}

const globalForPrisma = globalThis as typeof globalThis & {
  __prismaDb?: ReturnType<typeof createDbClient>;
};

export const db = globalForPrisma.__prismaDb ?? createDbClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.__prismaDb = db;
}
