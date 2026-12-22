"use server";

import { cookies, headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { zfd } from "zod-form-data";

import { auth } from "@server/auth";
import { getLiveIncident, getSite, getViewer, PROPERTY_COOKIE } from "@server/command";
import * as incidents from "@server/command/incidents";
import { can, type Permissions } from "@shared/auth";
import { redirect } from "@shared/routing";
import {
    CLASSIFICATIONS,
    INCIDENT_TYPES,
    OUTCOMES,
    RESPONSE_REQUESTS,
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
 * The name to record against an action on a live incident, or nothing when the signed-in user's role doesn't allow
 * it or the incident isn't at a site they can see. Signed-out callers are sent to the login page.
 */
async function actorOnLive(permissions: Permissions, id: string) {
    const viewer = await getViewer();
    if (!can(viewer, permissions) || !(await getLiveIncident(viewer, id))) return null;
    return viewer.user.name;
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

    const code = await incidents.openIncident({
        site,
        // "—" when the site has no cameras: the incident is for the whole site
        cameraId: camera === "—" ? null : camera,
        type,
        description,
        reportedBy: viewer.user.name,
        assignedTo: viewer.user.name,
        test,
    });
    refresh();
    if (code) redirect(`/command/incidents/${code}`);
}

export async function classifyIncident(id: unknown, classification: unknown) {
    const result = z.object({ id: z.string(), classification: z.enum(CLASSIFICATIONS) })
        .safeParse({ id, classification });
    if (!result.success) return;
    const by = await actorOnLive({ incident: ["respond"] }, result.data.id);
    if (!by) return;

    await incidents.classify(result.data.id, result.data.classification, by);
    refresh();
}

export async function requestDrone(id: unknown) {
    const result = z.string().safeParse(id);
    if (!result.success) return;
    const by = await actorOnLive({ incident: ["respond"] }, result.data);
    if (!by) return;

    await incidents.requestDrone(result.data, by);
    refresh();
}

export async function requestResponse(id: unknown, kind: unknown) {
    const result = z.object({ id: z.string(), kind: z.enum(RESPONSE_REQUESTS) }).safeParse({ id, kind });
    if (!result.success) return;
    const by = await actorOnLive({ incident: ["respond"] }, result.data.id);
    if (!by) return;

    await incidents.requestResponse(result.data.id, result.data.kind, by);
    refresh();
}

const resolveSchema = zfd.formData({
    id: zfd.text(z.string()),
    outcome: zfd.text(z.enum(OUTCOMES, "Choose an outcome.")),
    note: zfd.text(z.string().max(2000).optional()),
    /** the crime or log reference the police gave, when they were called */
    policeRef: zfd.text(z.string().trim().max(60).optional()),
});

/** Closes the incident and lands on its finished record. */
export async function resolveIncident(_: unknown, formData: FormData) {
    const result = resolveSchema.safeParse(formData);
    if (!result.success) {
        return { properties: z.treeifyError(result.error).properties };
    }

    const by = await actorOnLive({ incident: ["resolve"] }, result.data.id);
    if (!by) return { properties: { outcome: { errors: ["Your account can't resolve this incident."] } } };

    const code = await incidents.resolve(result.data.id, result.data.outcome, result.data.note ?? "", result.data.policeRef ?? "", by);
    refresh();
    if (code) redirect(`/command/incidents/${code}`);
}
