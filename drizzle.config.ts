import "dotenv/config";
import { defineConfig } from "drizzle-kit";
import { envServer } from "@server/env";

export default defineConfig({
    // production's migrations, one per release (see server/migrate.ts); development uses `npm run drizzle:push`
    out: "./drizzle",
    schema: "./src/lib/server/db/schema",
    dialect: "postgresql",
    dbCredentials: {
        url: envServer.DATABASE_URL,
    },
});
