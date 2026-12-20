import "server-only";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const development = globalThis as typeof globalThis & {
  ruwangPromosiDb?: PrismaClient;
};

let database = development.ruwangPromosiDb;

export function getDatabase(): PrismaClient {
  if (!database) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL wajib diisi untuk mengakses PostgreSQL.");
    }

    // Prisma sends UTC date parameters that PostgreSQL interprets in the session time zone.
    const databaseUrl = new URL(connectionString);
    const startupOptions =
      databaseUrl.searchParams.getAll("options").at(-1) ?? process.env.PGOPTIONS;
    databaseUrl.searchParams.set(
      "options",
      [startupOptions, "-c timezone=UTC"].filter(Boolean).join(" "),
    );

    database = new PrismaClient({
      adapter: new PrismaPg({ connectionString: databaseUrl.toString() }),
    });

    if (process.env.NODE_ENV !== "production") {
      development.ruwangPromosiDb = database;
    }
  }

  return database;
}
