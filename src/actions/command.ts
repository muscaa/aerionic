"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { zfd } from "zod-form-data";

import {
    getOwner,
    getSite,
    getViewer,
    PROPERTY_COOKIE,
    ROLE_COOKIE,
} from "@server/command";
import * as live from "@server/command/live";
import { redirect } from "@shared/routing";
import {
    CLASSIFICATIONS,
    DETERRENCE_REQUESTS,
    INCIDENT_TYPES,
    OUTCOMES,
    ROLES,
    SITE_RESPONSE_REQUESTS,
} from "@type/command";

const COOKIE = {
    path: "/command",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 365,
} as const;

/** Every portal page reads the live store or the role, so refresh the whole tree. */
function refresh() {
    revalidatePath("/command", "layout");
}

/** The operator name to record against an action, or nothing if an owner tried it. */
async function operatorName() {
    const viewer = await getViewer();
    return viewer.role === "operator" ? viewer.user.name : null;
}

/**
 * Switches the property the owner portal shows. Setting the cookie from an
 * action re-renders the current route, so the page and sidebar pick it up together.
 */
export async function selectProperty(id: unknown) {
    const result = z.string().safeParse(id);
    if (!result.success) return;

    const owner = await getOwner();
    // only ever remember a property this owner actually has
    if (!owner.properties.some((p) => p.id === result.data)) return;

    const store = await cookies();
    store.set(PROPERTY_COOKIE, result.data, COOKIE);
}

/** Demo only: which account the portal shows. Goes away once there's a real session. */
export async function setRole(role: unknown) {
    const result = z.enum(ROLES).safeParse(role);
    if (!result.success) return;

    const store = await cookies();
    store.set(ROLE_COOKIE, result.data, COOKIE);
    // the pages differ per role, so start from the overview
    redirect("/command");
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
    store.delete({ name: ROLE_COOKIE, path: "/command" });
    redirect("/");
}

/* ----- incident workflow (operators only) ----- */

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
    if (viewer.role !== "operator") return { properties: { site: { errors: ["Only operators can open incidents."] } } };

    const { site: siteId, camera, type, description, test } = result.data;
    const site = getSite(viewer, siteId);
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
    const by = await operatorName();
    const result = z.object({ id: z.string(), classification: z.enum(CLASSIFICATIONS) })
        .safeParse({ id, classification });
    if (!by || !result.success) return;

    live.classify(result.data.id, result.data.classification, by);
    refresh();
}

export async function requestDrone(id: unknown) {
    const by = await operatorName();
    const result = z.string().safeParse(id);
    if (!by || !result.success) return;

    live.requestDrone(result.data, by);
    refresh();
}

export async function requestResponse(id: unknown, kind: unknown) {
    const by = await operatorName();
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

    const by = await operatorName();
    if (!by) return { properties: { outcome: { errors: ["Only operators can resolve incidents."] } } };

    const record = live.resolve(result.data.id, result.data.outcome, result.data.note ?? "", by);
    refresh();
    if (record) redirect(`/command/incidents/${record.id}`);
}

/* ----- settings (operators only) ----- */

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
    if (!(await operatorName())) return { saved: false };

    // TODO: persist the site's settings once a backend exists.
    return { saved: true };
}
