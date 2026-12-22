import { cache } from "react";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";

import { requireSession } from "@server/auth/session";
import { can, primaryRole, ROLE_LABELS, type Permissions } from "@shared/auth";
import type {
    Incident,
    IncidentStats,
    LiveIncident,
    NotificationPreferences,
    Owner,
    Property,
    Viewer,
    WorkspaceStats,
} from "@type/command";
import { findLive, findResolved, listLive, listResolved } from "./incidents";
import { listSites, listSitesOwnedBy } from "./sites";

/**
 * Data access for the portal. Who's signed in and their role come from the
 * session; sites and incidents from the database (`./sites`, `./incidents`).
 * Keep these signatures when
 * swapping the implementation so the pages don't need to change.
 */

/** Remembers which property the owner portal is showing, across every page in it. */
export const PROPERTY_COOKIE = "command_property";

const MONTH = 30 * 86_400_000;

// TODO: store each owner's choices once notifications are sent
const DEFAULT_NOTIFICATIONS: NotificationPreferences = {
    incidentOpened: true,
    passedToPolice: true,
    weeklySummary: false,
};

/**
 * The signed-in user, as the portal shows them; signed-out visitors are sent to
 * the login page. Every portal page calls this, so it's also the portal's gate.
 * Asked once per request, however many components call it.
 */
export const getViewer = cache(async (): Promise<Viewer> => {
    const { user } = await requireSession("/command");
    const role = primaryRole(user.role);

    if (role !== "owner") {
        return { role, user: { name: user.name, email: user.email, company: "Aerionic", title: ROLE_LABELS[role] } };
    }

    const properties = await listSitesOwnedBy(user.id);
    return {
        role,
        user: {
            name: user.name,
            email: user.email,
            company: properties.find((p) => p.company)?.company ?? "",
            properties,
            notifications: DEFAULT_NOTIFICATIONS,
        },
    };
});

/** {@link getViewer}, for pages only some roles may open: for the rest the page doesn't exist. */
export async function getViewerFor(permissions: Permissions): Promise<Viewer> {
    const viewer = await getViewer();
    if (!can(viewer, permissions)) notFound();
    return viewer;
}

const allSites = cache(listSites);

/** Every property the viewer may see: an owner's own, or every site for operators and admins. */
export async function propertiesFor(viewer: Viewer): Promise<Property[]> {
    return viewer.role === "owner" ? viewer.user.properties : allSites();
}

export async function getSite(viewer: Viewer, id: string): Promise<Property | undefined> {
    return (await propertiesFor(viewer)).find((p) => p.id === id);
}

/** By the reference in its link, e.g. S-1001 (case ignored). */
export async function getSiteByCode(viewer: Viewer, code: string): Promise<Property | undefined> {
    const wanted = code.toUpperCase();
    return (await propertiesFor(viewer)).find((p) => p.code === wanted);
}

/** Falls back to the owner's first property when `id` is missing or unknown; undefined while they have none. */
function resolveProperty(owner: Owner, id?: string): Property | undefined {
    return owner.properties.find((p) => p.id === id) ?? owner.properties[0];
}

/** The property picked in the owner's sidebar, or their first one; undefined while they have none. */
export async function getSelectedProperty(owner: Owner): Promise<Property | undefined> {
    const store = await cookies();
    return resolveProperty(owner, store.get(PROPERTY_COOKIE)?.value);
}

/**
 * Whether the portal sidebar is expanded. The cookie is written by the shadcn
 * `SidebarProvider` (`sidebar_state`); missing means expanded.
 */
export async function getSidebarOpen(): Promise<boolean> {
    const store = await cookies();
    return store.get("sidebar_state")?.value !== "false";
}

/** Resolved incidents for one property, newest first. */
export async function getIncidents(property: Property): Promise<Incident[]> {
    return listResolved([property.id]);
}

/** Resolved incidents across several properties, newest first. */
export async function getIncidentsFor(properties: readonly Property[]): Promise<Incident[]> {
    return listResolved(properties.map((p) => p.id));
}

/**
 * A resolved incident at any property the viewer can see, not just the selected
 * one, so a link to an incident keeps working after switching property.
 */
export async function getIncident(viewer: Viewer, id: string): Promise<Incident | undefined> {
    return findResolved(id, (await propertiesFor(viewer)).map((p) => p.id));
}

/** Incidents still being handled at the viewer's properties, newest first. */
export async function getLiveIncidents(viewer: Viewer): Promise<LiveIncident[]> {
    return listLive((await propertiesFor(viewer)).map((p) => p.id));
}

export async function getLiveIncident(viewer: Viewer, id: string): Promise<LiveIncident | undefined> {
    return findLive(id, (await propertiesFor(viewer)).map((p) => p.id));
}

export async function getIncidentStats(incidents: readonly Incident[]): Promise<IncidentStats> {
    const now = Date.now();
    return {
        lastMonth: incidents.filter((i) => now - i.at < MONTH).length,
        total: incidents.length,
        averageReviewSeconds: incidents.length
            ? Math.round(incidents.reduce((sum, i) => sum + i.reviewSeconds, 0) / incidents.length)
            : 0,
    };
}

export async function getWorkspaceStats(
    sites: readonly Property[],
    live: readonly LiveIncident[],
    incidents: readonly Incident[]
): Promise<WorkspaceStats> {
    const now = Date.now();
    const liveSites = new Set(live.map((i) => i.propertyId));
    return {
        live: live.length,
        sites: sites.length,
        monitoring: sites.filter((s) => s.status === "monitoring" && !liveSites.has(s.id)).length,
        attention: sites.filter((s) => s.status === "attention").length,
        lastMonth: incidents.filter((i) => now - i.at < MONTH).length,
    };
}

/** The moment the page rendered; seeds client-side timers so server and client agree. */
export async function getServerTime(): Promise<number> {
    return Date.now();
}
