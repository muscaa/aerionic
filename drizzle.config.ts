import "dotenv/config";
import { defineConfig } from "drizzle-kit";
import { envServer } from "@server/env";

export default defineConfig({
    // committed: `npm run drizzle:migrate` applies them
    out: "./drizzle",
    schema: "./src/lib/server/db/schema",
    dialect: "postgresql",
    dbCredentials: {
        url: envServer.DATABASE_URL,
    },
});
