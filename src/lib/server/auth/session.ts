/**
 * The signed in user, for server components, server actions and route handlers. Kept apart from `index.ts`, which the
 * Better Auth CLI loads outside Next.js.
 */
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@server/auth";

/** The signed in user's session, or null; asked once per request however many times it's called. */
export const getSession = cache(async () => auth.api.getSession({ headers: await headers() }));

/**
 * The session, for pages and actions of signed in users; signed out visitors are sent to the login page, and back to
 * `returnTo` (a path of this site) after signing in.
 */
export async function requireSession(returnTo?: string) {
    const session = await getSession();
    if (!session) {
        redirect(returnTo ? `/login?redirect=${encodeURIComponent(returnTo)}` : "/login");
    }
    return session;
}
