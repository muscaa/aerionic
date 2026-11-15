import { cookies } from "next/headers";

import type { Incident, IncidentStats, Owner, Property } from "@type/command";
import { DEMO_OWNER, generateIncidents } from "./demo";

/**
 * Data access for the owner portal. Everything is served from the seeded demo
 * account until auth and a real backend exist; keep these signatures when
 * swapping the implementation so the pages don't need to change.
 */

// TODO: resolve the signed-in owner from the session once auth exists.
export async function getOwner(): Promise<Owner> {
    return DEMO_OWNER;
}

/** Remembers which property the portal is showing, across every page in it. */
export const PROPERTY_COOKIE = "command_property";

/** Falls back to the owner's first property when `id` is missing or unknown. */
export function resolveProperty(owner: Owner, id?: string): Property {
    return owner.properties.find((p) => p.id === id) ?? owner.properties[0];
}

/** The property picked in the sidebar, or the owner's first one. */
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

/** Newest first. */
export async function getIncidents(property: Property): Promise<Incident[]> {
    return generateIncidents(property);
}

/**
 * Looks across every property the owner has, not just the selected one, so a
 * link to an incident keeps working after switching property.
 */
export async function getIncident(owner: Owner, id: string): Promise<Incident | undefined> {
    for (const property of owner.properties) {
        const incident = (await getIncidents(property)).find((i) => i.id === id);
        if (incident) return incident;
    }
    return undefined;
}

const MONTH = 30 * 86_400_000;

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
