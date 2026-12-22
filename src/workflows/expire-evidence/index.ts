import { deleteAbandonedUploads, deleteExpiredEvidence } from "./steps";

/**
 * Deletes incident evidence from storage once its site's retention runs out, and uploads that never finished. Each
 * its own step, retried on its own.
 */
export async function expireEvidence() {
    "use workflow";

    const expired = await deleteExpiredEvidence();
    const abandoned = await deleteAbandonedUploads();
    return { expired, abandoned };
}
