/**
 * The signed in user, for server components, server actions and route handlers. Kept apart from `index.ts`, which the
 * Better Auth CLI loads outside Next.js.
 */
import { cache } from "react";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { auth } from "@server/auth";
import { can } from "@shared/auth";
import type { Permissions } from "@shared/auth";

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

/**
 * Like {@link requireSession}, but only for users whose role allows `permissions`; for others the page doesn't exist,
 * so they learn nothing about it.
 */
export async function requirePermission(permissions: Permissions, returnTo?: string) {
    const session = await requireSession(returnTo);
    if (!can(session.user, permissions)) {
        notFound();
    }
    return session;
}
