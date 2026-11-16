import { cookies } from "next/headers";
import { notFound } from "next/navigation";

import { requireSession } from "@server/auth/session";
import { can, primaryRole, ROLE_LABELS, type Permissions } from "@shared/auth";
import type {
    Incident,
    IncidentStats,
    LiveIncident,
    Owner,
    Property,
    Viewer,
    WorkspaceStats,
} from "@type/command";
import { DEMO_OWNER, DEMO_SITES, generateIncidents } from "./demo";
import { findLive, listLive, resolvedFor } from "./live";

/**
 * Data access for the portal. Who's signed in and their role come from the
 * session; everything else is served from the seeded demo data and the
 * in-memory live store until the database has it. Keep these signatures when
 * swapping the implementation so the pages don't need to change.
 */

/** Remembers which property the owner portal is showing, across every page in it. */
export const PROPERTY_COOKIE = "command_property";

const MONTH = 30 * 86_400_000;

/**
 * The signed-in user, as the portal shows them; signed-out visitors are sent to
 * the login page. Every portal page calls this, so it's also the portal's gate.
 */
export async function getViewer(): Promise<Viewer> {
    const { user } = await requireSession("/command");
    const role = primaryRole(user.role);

    // TODO: an owner's company, properties and preferences are demo data until the database has them
    return role === "owner"
        ? { role, user: { ...DEMO_OWNER, name: user.name, email: user.email } }
        : { role, user: { name: user.name, email: user.email, company: "Aerionic", title: ROLE_LABELS[role] } };
}

/** {@link getViewer}, for pages only some roles may open: for the rest the page doesn't exist. */
export async function getViewerFor(permissions: Permissions): Promise<Viewer> {
    const viewer = await getViewer();
    if (!can(viewer, permissions)) notFound();
    return viewer;
}

/** Every property the viewer may see: an owner's own, or the whole workspace. */
export function propertiesFor(viewer: Viewer): Property[] {
    return viewer.role === "owner" ? viewer.user.properties : DEMO_SITES;
}

export function getSite(viewer: Viewer, id: string): Property | undefined {
    return propertiesFor(viewer).find((p) => p.id === id);
}

/** Falls back to the owner's first property when `id` is missing or unknown. */
export function resolveProperty(owner: Owner, id?: string): Property {
    return owner.properties.find((p) => p.id === id) ?? owner.properties[0];
}

/** The property picked in the owner's sidebar, or their first one. */
export async function getSelectedProperty(owner: Owner): Promise<Property> {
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
    // a site still being commissioned has no alarm history of its own yet
    const history = property.status === "paused" ? [] : generateIncidents(property);
    return [...resolvedFor(property.id), ...history].sort((a, b) => b.at - a.at);
}

/** Resolved incidents across several properties, newest first. */
export async function getIncidentsFor(properties: readonly Property[]): Promise<Incident[]> {
    const lists = await Promise.all(properties.map(getIncidents));
    return lists.flat().sort((a, b) => b.at - a.at);
}

/**
 * Looks across every property the viewer can see, not just the selected one,
 * so a link to an incident keeps working after switching property.
 */
export async function getIncident(viewer: Viewer, id: string): Promise<Incident | undefined> {
    for (const property of propertiesFor(viewer)) {
        const incident = (await getIncidents(property)).find((i) => i.id === id);
        if (incident) return incident;
    }
    return undefined;
}

/** Incidents still being handled at the viewer's properties, newest first. */
export async function getLiveIncidents(viewer: Viewer): Promise<LiveIncident[]> {
    const ids = new Set(propertiesFor(viewer).map((p) => p.id));
    return listLive().filter((i) => ids.has(i.propertyId));
}

export async function getLiveIncident(viewer: Viewer, id: string): Promise<LiveIncident | undefined> {
    const incident = findLive(id);
    return incident && getSite(viewer, incident.propertyId) ? incident : undefined;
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
