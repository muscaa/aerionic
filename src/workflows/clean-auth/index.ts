import { deleteExpiredSessions, deleteExpiredVerifications } from "./steps";

/**
 * Deletes what Better Auth leaves behind once it expires: signed-out-by-time sessions, and used or stale
 * verification tokens (email links, sign-in codes). Each its own step, retried on its own.
 */
export async function cleanAuth() {
    "use workflow";

    const sessions = await deleteExpiredSessions();
    const verifications = await deleteExpiredVerifications();
    return { sessions, verifications };
}
