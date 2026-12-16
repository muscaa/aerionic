/**
 * Turning the owner emails an admin types into accounts: an existing owner account is used as it is, a new address
 * gets an owner account without a password, and an email to choose one once the site is saved. Only for admins: the
 * calls go through Better Auth's admin endpoints, which check the signed-in user's permissions again.
 */
import { inArray } from "drizzle-orm";
import { headers } from "next/headers";
import { APIError } from "better-auth/api";

import { auth } from "@server/auth";
import { db } from "@server/db";
import { user } from "@server/db/schema";
import { primaryRole, ROLE_LABELS } from "@shared/auth";

export type OwnerResolution =
    | { ok: true; ownerIds: string[]; invited: string[] }
    | { ok: false; error: string };

function apiMessage(error: unknown) {
    return error instanceof APIError ? error.message : "Something went wrong.";
}

/** The accounts for `emails`, creating owner accounts for the new ones. Nothing is created when any email is refused. */
export async function resolveOwners(emails: string[]): Promise<OwnerResolution> {
    const wanted = [...new Set(emails.map((email) => email.trim().toLowerCase()).filter(Boolean))];
    if (!wanted.length) return { ok: true, ownerIds: [], invited: [] };

    const existing = await db
        .select({ id: user.id, email: user.email, role: user.role })
        .from(user)
        .where(inArray(user.email, wanted));

    // staff accounts see every site anyway; making one an owner would mix the two portals
    const staff = existing.find((account) => primaryRole(account.role) !== "owner");
    if (staff) {
        return { ok: false, error: `${staff.email} is an ${ROLE_LABELS[primaryRole(staff.role)].toLowerCase()} account, not an owner.` };
    }

    const known = new Set(existing.map((account) => account.email.toLowerCase()));
    const ownerIds = existing.map((account) => account.id);
    const invited: string[] = [];
    const requestHeaders = await headers();

    for (const email of wanted.filter((email) => !known.has(email))) {
        try {
            const { user: created } = await auth.api.createUser({
                // the name comes from the email until they or an admin set one
                body: { email, name: "", role: "owner", data: { emailVerified: true } },
                headers: requestHeaders,
            });
            ownerIds.push(created.id);
            invited.push(email);
        } catch (error) {
            return { ok: false, error: `Couldn't add ${email}: ${apiMessage(error)}` };
        }
    }

    return { ok: true, ownerIds, invited };
}

/**
 * Emails each new owner a link to choose their password, the same link as "Forgot password". Returns the addresses
 * that couldn't be emailed, for the admin to resend from the users page.
 */
export async function inviteOwners(emails: string[]) {
    const failed: string[] = [];
    const requestHeaders = await headers();

    for (const email of emails) {
        try {
            await auth.api.requestPasswordReset({ body: { email, redirectTo: "/reset-password" }, headers: requestHeaders });
        } catch (error) {
            console.error(`Couldn't email ${email} their password link:`, error);
            failed.push(email);
        }
    }
    return failed;
}
