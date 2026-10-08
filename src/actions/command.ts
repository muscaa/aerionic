"use server";

import { cookies } from "next/headers";
import { z } from "zod";
import { getOwner, PROPERTY_COOKIE } from "@server/command";
import { redirect } from "@shared/routing";

const propertySchema = z.string();

const notificationSchema = z.object({
    key: z.enum(["incidentOpened", "passedToPolice", "weeklySummary"]),
    enabled: z.boolean(),
});

/**
 * Switches the property the portal shows. Setting the cookie from an action
 * re-renders the current route, so the page and navbar pick it up together.
 */
export async function selectProperty(id: unknown) {
    const result = propertySchema.safeParse(id);
    if (!result.success) return;

    const owner = await getOwner();
    // only ever remember a property this owner actually has
    if (!owner.properties.some((p) => p.id === result.data)) return;

    const store = await cookies();
    store.set(PROPERTY_COOKIE, result.data, {
        path: "/command",
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 24 * 365,
    });
}

/**
 * Turns one email notification on or off. Validated, but nothing is stored
 * yet; the demo account always comes back with its defaults.
 */
export async function updateNotificationPreference(key: unknown, enabled: unknown) {
    const result = notificationSchema.safeParse({ key, enabled });
    if (!result.success) return;

    // TODO: persist result.data against the signed-in owner once a backend exists.
}

/**
 * There is no session yet, so signing out only forgets the portal's state and
 * leaves for the public site.
 */
// TODO: end the real session here once auth exists.
export async function signOut() {
    const store = await cookies();
    store.delete({ name: PROPERTY_COOKIE, path: "/command" });
    redirect("/");
}
