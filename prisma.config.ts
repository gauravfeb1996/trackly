import * as dotenv from "dotenv";
dotenv.config();

import { definePrismaConfig } from "prisma/config";
import { defineConfig as ormConfig } from "@prisma/orm-postgres/config";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set in the environment variables.");
}

export default definePrismaConfig({
  skills: {
    agents: ["claude", "cursor", "agents", "devin"],
  },
  orm: ormConfig({
    db: {
      connection: process.env["DATABASE_URL"]!,
    },
    contract: "./prisma/schema.prisma"
  }),
});
