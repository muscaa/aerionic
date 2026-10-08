/**
 * Shapes and option values for the owner portal under `/command`. The demo
 * data source in `@server/command` builds these; a real backend should return
 * the same shapes so the views don't change.
 */

export const OUTCOMES = [
    "False alarm",
    "Resolved on site",
    "Intruder left site",
    "Passed to police",
    "Authorised vehicle",
    "Equipment fault",
] as const;

export const INCIDENT_TYPES = [
    "Intrusion alert",
    "Perimeter breach",
    "Loitering",
    "Vehicle on site out of hours",
    "Tamper alarm",
    "Unauthorised access",
] as const;

export const ZONES = [
    "Main gate",
    "Trailer park",
    "North fence line",
    "East yard",
    "Loading bay",
    "Car park",
    "Rear compound",
    "Office entrance",
] as const;

export const PROPERTY_KINDS = [
    "Logistics & warehouse",
    "Vehicle compound",
    "Construction site",
    "Estate",
    "Solar farm",
    "Industrial site",
] as const;

/** How far back the incidents list looks; `days: null` means no limit. */
export const INCIDENT_PERIODS = [
    { value: "all", label: "All time", days: null },
    { value: "7", label: "Last 7 days", days: 7 },
    { value: "30", label: "Last 30 days", days: 30 },
    { value: "90", label: "Last 90 days", days: 90 },
] as const;

export type Outcome = (typeof OUTCOMES)[number];
export type IncidentPeriod = (typeof INCIDENT_PERIODS)[number]["value"];
export type IncidentType = (typeof INCIDENT_TYPES)[number];
export type Zone = (typeof ZONES)[number];
export type PropertyKind = (typeof PROPERTY_KINDS)[number];

export interface Camera {
    id: string;
    zone: Zone;
    online: boolean;
}

export interface Property {
    id: string;
    name: string;
    kind: PropertyKind;
    address: string;
    /** Drives the generated site plan, so a property always draws the same. */
    seed: number;
    road: string;
    cameras: Camera[];
    retentionDays: number;
    customerSince: string;
}

export type IncidentEventKind =
    | "alert"
    | "review"
    | "note"
    | "drone"
    | "police"
    | "done";

export interface IncidentEvent {
    kind: IncidentEventKind;
    /** Epoch milliseconds. */
    at: number;
    title: string;
    detail: string;
}

export interface Evidence {
    name: string;
    label: string;
    size: string;
    kind: "video" | "drone" | "file";
}

export interface Incident {
    id: string;
    propertyId: string;
    propertyName: string;
    address: string;
    /** Epoch milliseconds the alert was raised. */
    at: number;
    type: IncidentType;
    outcome: Outcome;
    cameraId: string;
    zone: Zone;
    /** Whether an aerial unit was deployed. */
    aerial: boolean;
    reviewSeconds: number;
    durationSeconds: number;
    status: "Resolved" | "Closed";
    policeRef: string | null;
    events: IncidentEvent[];
    evidence: Evidence[];
}

export interface IncidentStats {
    lastMonth: number;
    total: number;
    averageReviewSeconds: number;
}

export interface IncidentFilters {
    /** Free text, matched against reference, zone, camera, type and outcome. */
    query: string;
    outcome: Outcome | "all";
    period: IncidentPeriod;
}

export interface NotificationPreferences {
    incidentOpened: boolean;
    passedToPolice: boolean;
    weeklySummary: boolean;
}

export interface Owner {
    name: string;
    email: string;
    company: string;
    properties: Property[];
    notifications: NotificationPreferences;
}
