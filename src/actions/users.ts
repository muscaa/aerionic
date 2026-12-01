"use server";

import { headers } from "next/headers";
import { APIError } from "better-auth/api";

import { auth } from "@server/auth";
import { getViewer } from "@server/command";
import { can } from "@shared/auth";
import type { AuthResult } from "@/hooks/auth-action";

/**
 * Emails a user a link to choose a password, for an admin on the users page (a new account, or "Send password link").
 * It's the same endpoint as "Forgot password", but called here on the server: through `/api/auth` it wants a captcha
 * token from the person whose email it is, which the admin's dialog doesn't have.
 */
export async function sendPasswordLink(email: string): Promise<AuthResult> {
    const viewer = await getViewer();
    if (!can(viewer, { user: ["create"] })) {
        return { error: { status: 403 } };
    }

    try {
        await auth.api.requestPasswordReset({
            body: { email, redirectTo: "/reset-password" },
            headers: await headers(),
        });
        return { error: null };
    } catch (error) {
        if (error instanceof APIError) {
            return { error: { code: (error.body as { code?: string } | undefined)?.code, status: error.statusCode } };
        }
        console.error("Couldn't send a password link:", error);
        return { error: {} };
    }
}
