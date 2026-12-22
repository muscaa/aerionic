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

/** "Unknown" while the streaming server can't be asked: not configured, or not answering. */
export const CAMERA_STATES = ["Online", "Degraded", "Offline", "Unknown"] as const;

/** A site's standing status. "Active incident" is never stored — it's derived from the live incidents. */
export const SITE_STATUSES = ["monitoring", "attention", "paused"] as const;

/** How much CCTV an incident's evidence pack keeps. */
export const RECORDING_COVERAGE = ["incident", "clip", "continuous"] as const;

/** Where a site's response requests (drone, deterrence, dispatch) go. */
export const RESPONSE_MODES = ["test", "live"] as const;

/** How response requests reach the flight operations contact. */
export const REQUEST_DELIVERY = ["email-link", "email", "webhook"] as const;

/** How an operator classifies the camera event under review. */
export const CLASSIFICATIONS = ["Person", "Vehicle", "Unknown", "False alarm"] as const;

/** Requests that need the drone overhead. */
export const DETERRENCE_REQUESTS = ["Spotlight", "Voice challenge", "Drone siren"] as const;

/** Requests handled on the ground. */
export const SITE_RESPONSE_REQUESTS = ["Site alarm", "Dispatch security", "Call police"] as const;

/** Every request an operator can make about an incident. */
export const RESPONSE_REQUESTS = [...DETERRENCE_REQUESTS, ...SITE_RESPONSE_REQUESTS] as const;

export type Outcome = (typeof OUTCOMES)[number];
export type CameraState = (typeof CAMERA_STATES)[number];
export type SiteStatus = (typeof SITE_STATUSES)[number];
export type RecordingCoverage = (typeof RECORDING_COVERAGE)[number];
export type ResponseMode = (typeof RESPONSE_MODES)[number];
export type RequestDelivery = (typeof REQUEST_DELIVERY)[number];
export type Classification = (typeof CLASSIFICATIONS)[number];
export type DeterrenceRequest = (typeof DETERRENCE_REQUESTS)[number];
export type SiteResponseRequest = (typeof SITE_RESPONSE_REQUESTS)[number];
export type ResponseRequest = DeterrenceRequest | SiteResponseRequest;
export type IncidentPeriod = (typeof INCIDENT_PERIODS)[number]["value"];
export type IncidentType = (typeof INCIDENT_TYPES)[number];
export type PropertyKind = (typeof PROPERTY_KINDS)[number];

export interface Camera {
    /** the database id; the streaming server knows the camera by it */
    id: string;
    /** short label shown to people, numbered per site: CAM-1, CAM-2… */
    code: string;
    /** where it looks, e.g. "Main gate" */
    zone: string;
    state: CameraState;
    model: string | null;
}

/** Someone who sees a site in the owner portal. */
export interface SiteOwner {
    id: string;
    name: string;
    email: string;
}

/**
 * A site, as the portal shows it. Built from the `site` table by `@server/command/sites`; fields with no table yet
 * (cameras, recording, connection) are filled in there.
 */
export interface Property {
    /** the database id, used in links */
    id: string;
    /** the short reference shown to people, e.g. S-1001 */
    code: string;
    name: string;
    kind: PropertyKind;
    /** the full address, postcode included, for display */
    address: string;
    region: string | null;
    status: SiteStatus;
    /** the company that owns the property, as it appears on reports */
    company: string | null;
    owners: SiteOwner[];
    /** Drives the generated site plan, so a property always draws the same. */
    seed: number;
    road: string;
    cameras: Camera[];
    /** null until set when the site is commissioned */
    retentionDays: number | null;
    customerSince: string;
    /** when it was last changed, ms since the epoch; forms key on it to start over from saved values */
    updatedAt: number;
    /** Who watches the site, e.g. "24/7 remote monitoring". */
    supervision: string | null;
    /** Who flies the drone when one is requested. */
    aerialPartner: string | null;
    recording: string;
    connection: string;
    /** how it's run: evidence and response routing, set on the site settings page */
    settings: SiteSettings;
}

/** A site's operating settings, edited on the site settings page. */
export interface SiteSettings {
    coverage: RecordingCoverage;
    /** seconds of footage kept from before and after the event */
    preEventSeconds: number;
    postEventSeconds: number;
    responseMode: ResponseMode;
    /** who response requests go to; null until set, and required for live mode */
    flightOpsContact: string | null;
    delivery: RequestDelivery;
}

/** What the site form edits: the columns as they're stored. */
export interface SiteFormValues {
    name: string;
    kind: PropertyKind;
    company: string;
    address: string;
    postcode: string;
    region: string;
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

/** A camera's stream addresses, for operators and admins editing it; they usually carry the camera's password. */
export interface CameraStreams {
    streamUrl: string;
    /** a smaller stream for the camera AI; null to use the full one */
    detectStreamUrl: string | null;
}

/** A site's server and agent, as the site settings page shows it. */
export interface SiteServerStatus {
    /** one has been connected (it has a key), whether or not it has called in */
    connected: boolean;
    /** it called in within the last few minutes */
    online: boolean;
    lastSeenAt: number | null;
    version: string | null;
}

export interface Evidence {
    name: string;
    label: string;
    /** "1.2 MB"; null when it isn't known */
    size: string | null;
    kind: "video" | "drone" | "file";
    /** where to download it; null while it isn't served yet */
    href: string | null;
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
    /** the camera's label, e.g. CAM-1, or "—" for the whole site */
    cameraId: string;
    zone: string;
    /** Whether an aerial unit was deployed. */
    aerial: boolean;
    reviewSeconds: number;
    durationSeconds: number;
    status: "Resolved" | "Closed";
    policeRef: string | null;
    events: IncidentEvent[];
    evidence: Evidence[];
    /** Raised to walk the workflow, not by a real alarm. */
    test?: boolean;
    /** where the detection snapshot is shown from, once the site's agent has uploaded it */
    snapshot: string | null;
    /** where the clip around the alarm plays from, once uploaded */
    clip: string | null;
}

/** Drone requests are acknowledged by flight operations, then the drone is overhead. */
export type DroneStage = "idle" | "requested" | "acknowledged" | "airborne";

/** An incident still being handled. Becomes an `Incident` once resolved. */
export interface LiveIncident {
    id: string;
    propertyId: string;
    propertyName: string;
    address: string;
    /** the camera's label, e.g. CAM-1, or "—" for the whole site */
    cameraId: string;
    /** the camera's database id, for its live view; null for the whole site */
    cameraRef: string | null;
    zone: string;
    type: IncidentType;
    /** Epoch milliseconds. */
    openedAt: number;
    test: boolean;
    description: string;
    reportedBy: string;
    assignedTo: string;
    classification: Classification | null;
    classifiedAt: number | null;
    drone: {
        stage: DroneStage;
        unit: string;
        /** Percent. */
        battery: number;
        requestedAt: number | null;
        acknowledgedAt: number | null;
        airborneAt: number | null;
    };
    requests: { kind: ResponseRequest; at: number }[];
    events: IncidentEvent[];
    /** where the detection snapshot is shown from, once the site's agent has uploaded it */
    snapshot: string | null;
    /** where the clip around the alarm plays from, once uploaded */
    clip: string | null;
}

export interface IncidentStats {
    lastMonth: number;
    total: number;
    averageReviewSeconds: number;
}

export interface IncidentFilters {
    /** Free text, matched against reference, zone, camera, type and outcome. */
    query: string;
    /** A property id, or every property the viewer can see. */
    site: string;
    outcome: Outcome | "all";
    period: IncidentPeriod;
}

export interface NotificationPreferences {
    incidentOpened: boolean;
    passedToPolice: boolean;
    weeklySummary: boolean;
}

export interface Operator {
    name: string;
    email: string;
    company: string;
    title: string;
}

/**
 * Who is looking at the portal: owners see their own properties; operators and admins run the whole workspace. What
 * each may do is in `@shared/auth`'s roles: check with `can(viewer, …)`.
 */
export type Viewer =
    | { role: "owner"; user: Owner }
    | { role: "operator" | "admin"; user: Operator };

export interface WorkspaceStats {
    live: number;
    sites: number;
    monitoring: number;
    attention: number;
    lastMonth: number;
}

export interface Owner {
    name: string;
    email: string;
    /** from their sites; empty until they have one with a company set */
    company: string;
    properties: Property[];
    notifications: NotificationPreferences;
}
