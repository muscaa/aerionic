import { lt } from "drizzle-orm";
import { db } from "@server/db";
import { session, verification } from "@server/db/schema";

export async function deleteExpiredSessions() {
    "use step";

    const deleted = await db.delete(session).where(lt(session.expiresAt, new Date())).returning({ id: session.id });
    return deleted.length;
}

export async function deleteExpiredVerifications() {
    "use step";

    const deleted = await db.delete(verification).where(lt(verification.expiresAt, new Date())).returning({ id: verification.id });
    return deleted.length;
}
