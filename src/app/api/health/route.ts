import { sql } from "drizzle-orm";
import { db } from "@server/db";

// checked on every call, never cached or prerendered
export const dynamic = "force-dynamic";

/**
 * Whether the app is up and reaches its database: 200, or 503 when it doesn't. For the container's health check and
 * Uptime Kuma (http://aerionic:3000/api/health inside the server, https://<domain>/api/health outside).
 */
export async function GET() {
    try {
        await db.execute(sql`select 1`);
        return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
    } catch (error) {
        console.error("Health check failed:", error);
        return Response.json({ ok: false }, { status: 503, headers: { "Cache-Control": "no-store" } });
    }
}
