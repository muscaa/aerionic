"use server";

import { cookies, headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { zfd } from "zod-form-data";

import { auth } from "@server/auth";
import { getSite, getViewer, PROPERTY_COOKIE } from "@server/command";
import * as live from "@server/command/live";
import { can, type Permissions } from "@shared/auth";
import { redirect } from "@shared/routing";
import {
    CLASSIFICATIONS,
    DETERRENCE_REQUESTS,
    INCIDENT_TYPES,
    OUTCOMES,
    SITE_RESPONSE_REQUESTS,
} from "@type/command";

const COOKIE = {
    path: "/command",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 365,
} as const;

/** Every portal page reads the live store, so refresh the whole tree. */
function refresh() {
    revalidatePath("/command", "layout");
}

/**
 * The name to record against an action, or nothing when the signed-in user's
 * role doesn't allow it. Signed-out callers are sent to the login page.
 */
async function actorFor(permissions: Permissions) {
    const viewer = await getViewer();
    return can(viewer, permissions) ? viewer.user.name : null;
}

/**
 * Switches the property the owner portal shows. Setting the cookie from an
 * action re-renders the current route, so the page and sidebar pick it up together.
 */
export async function selectProperty(id: unknown) {
    const result = z.string().safeParse(id);
    if (!result.success) return;

    const viewer = await getViewer();
    // only ever remember a property this owner actually has
    if (viewer.role !== "owner" || !viewer.user.properties.some((p) => p.id === result.data)) return;

    const store = await cookies();
    store.set(PROPERTY_COOKIE, result.data, COOKIE);
}

const notificationSchema = z.object({
    key: z.enum(["incidentOpened", "passedToPolice", "weeklySummary"]),
    enabled: z.boolean(),
});

/**
 * Turns one email notification on or off. Validated, but nothing is stored
 * yet; the demo account always comes back with its defaults.
 */
export async function updateNotificationPreference(key: unknown, enabled: unknown) {
    const result = notificationSchema.safeParse({ key, enabled });
    if (!result.success) return;
    await getViewer();

    // TODO: persist result.data against the signed-in owner once a backend exists.
}

/** Ends the session and leaves for the login page. */
export async function signOut() {
    // the nextCookies plugin clears the session cookies on the way out
    await auth.api.signOut({ headers: await headers() });
    const store = await cookies();
    store.delete({ name: PROPERTY_COOKIE, path: "/command" });
    redirect("/login");
}

/* ----- incident workflow (operators and admins) ----- */

const reportSchema = zfd.formData({
    site: zfd.text(z.string("Choose a site.")),
    camera: zfd.text(z.string("Choose a camera.")),
    type: zfd.text(z.enum(INCIDENT_TYPES, "Choose a type.")),
    description: zfd.text(z.string("Describe what's happening.")),
    test: zfd.checkbox(),
});

/** Opens a live incident by hand, real or test, and goes straight to it. */
export async function reportIncident(_: unknown, formData: FormData) {
    const result = reportSchema.safeParse(formData);
    if (!result.success) {
        return { properties: z.treeifyError(result.error).properties };
    }

    const viewer = await getViewer();
    if (!can(viewer, { incident: ["create"] })) {
        return { properties: { site: { errors: ["Your account can't open incidents."] } } };
    }

    const { site: siteId, camera, type, description, test } = result.data;
    const site = await getSite(viewer, siteId);
    if (!site) return { properties: { site: { errors: ["Choose a site."] } } };

    const incident = live.openIncident({
        site,
        cameraId: camera,
        type,
        description,
        reportedBy: viewer.user.name,
        test,
    });
    refresh();
    redirect(`/command/incidents/${incident.id}`);
}

export async function classifyIncident(id: unknown, classification: unknown) {
    const by = await actorFor({ incident: ["respond"] });
    const result = z.object({ id: z.string(), classification: z.enum(CLASSIFICATIONS) })
        .safeParse({ id, classification });
    if (!by || !result.success) return;

    live.classify(result.data.id, result.data.classification, by);
    refresh();
}

export async function requestDrone(id: unknown) {
    const by = await actorFor({ incident: ["respond"] });
    const result = z.string().safeParse(id);
    if (!by || !result.success) return;

    live.requestDrone(result.data, by);
    refresh();
}

export async function requestResponse(id: unknown, kind: unknown) {
    const by = await actorFor({ incident: ["respond"] });
    const result = z.object({
        id: z.string(),
        kind: z.enum([...DETERRENCE_REQUESTS, ...SITE_RESPONSE_REQUESTS]),
    }).safeParse({ id, kind });
    if (!by || !result.success) return;

    // TODO: requests are only logged; nothing is sent to the drone, the site or the police yet.
    live.requestResponse(result.data.id, result.data.kind, by);
    refresh();
}

const resolveSchema = zfd.formData({
    id: zfd.text(z.string()),
    outcome: zfd.text(z.enum(OUTCOMES, "Choose an outcome.")),
    note: zfd.text(z.string().optional()),
});

/** Closes the incident and lands on its finished record. */
export async function resolveIncident(_: unknown, formData: FormData) {
    const result = resolveSchema.safeParse(formData);
    if (!result.success) {
        return { properties: z.treeifyError(result.error).properties };
    }

    const by = await actorFor({ incident: ["resolve"] });
    if (!by) return { properties: { outcome: { errors: ["Your account can't resolve incidents."] } } };

    const record = live.resolve(result.data.id, result.data.outcome, result.data.note ?? "", by);
    refresh();
    if (record) redirect(`/command/incidents/${record.id}`);
}

/* ----- settings (operators and admins) ----- */

const settingsSchema = zfd.formData({
    site: zfd.text(z.string()),
    name: zfd.text(z.string("Give the site a name.")),
    coverage: zfd.text(z.string()),
    preEvent: zfd.numeric(z.number().min(0).max(120)),
    postEvent: zfd.numeric(z.number().min(0).max(120)),
    mode: zfd.text(z.enum(["test", "live"])),
    contact: zfd.text(z.email("Enter a valid email.")),
    delivery: zfd.text(z.string()),
});

/** Validates a site's settings. Not persisted yet. */
export async function saveSiteSettings(_: unknown, formData: FormData) {
    const result = settingsSchema.safeParse(formData);
    if (!result.success) {
        return { saved: false, properties: z.treeifyError(result.error).properties };
    }
    if (!(await actorFor({ property: ["update"] }))) return { saved: false };

    // TODO: persist the site's settings once a backend exists.
    return { saved: true };
}
