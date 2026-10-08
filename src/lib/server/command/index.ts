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

/** Falls back to the owner's first property when `id` is missing or unknown. */
export function resolveProperty(owner: Owner, id?: string): Property {
    return owner.properties.find((p) => p.id === id) ?? owner.properties[0];
}

/** Newest first. */
export async function getIncidents(property: Property): Promise<Incident[]> {
    return generateIncidents(property);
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
