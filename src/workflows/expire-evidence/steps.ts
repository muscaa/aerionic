import { and, eq, inArray, isNotNull, isNull, lt, sql } from "drizzle-orm";
import { db } from "@server/db";
import { evidence, incident, site } from "@server/db/schema";
import { deleteObjects } from "@server/storage";

/** At most this many files a step, so one step stays short; what's left goes the next night. */
const BATCH = 500;

/** Deletes the files, then their rows; returns how many went. */
async function remove(rows: { id: string; key: string }[]) {
    if (!rows.length) return 0;
    await deleteObjects(rows.map((row) => row.key));
    await db.delete(evidence).where(inArray(evidence.id, rows.map((row) => row.id)));
    return rows.length;
}

/** Evidence older than its site keeps footage for (the site's retention days; kept for good when that isn't set). */
export async function deleteExpiredEvidence() {
    "use step";

    const rows = await db
        .select({ id: evidence.id, key: evidence.key })
        .from(evidence)
        .innerJoin(incident, eq(incident.id, evidence.incidentId))
        .innerJoin(site, eq(site.id, incident.siteId))
        .where(and(isNotNull(site.retentionDays), sql`${evidence.capturedAt} < now() - make_interval(days => ${site.retentionDays})`))
        .limit(BATCH);
    return remove(rows);
}

/** Uploads an agent started a day ago and never finished: whatever part of the file reached storage goes too. */
export async function deleteAbandonedUploads() {
    "use step";

    const rows = await db
        .select({ id: evidence.id, key: evidence.key })
        .from(evidence)
        .where(and(isNull(evidence.uploadedAt), lt(evidence.createdAt, sql`now() - interval '1 day'`)))
        .limit(BATCH);
    return remove(rows);
}
