import {
    DETERRENCE_REQUESTS,
    type Classification,
    type Evidence,
    type Incident,
    type IncidentEvent,
    type IncidentType,
    type LiveIncident,
    type Outcome,
    type Property,
    type ResponseRequest,
} from "@type/command";
import { DEMO_OPERATOR, DEMO_SITES } from "./demo";

/**
 * Demo store for incidents being handled right now, and the ones resolved
 * this session. It lives in server memory, so it is shared by every visitor
 * and resets when the server restarts — swap it for a database later.
 *
 * Flight operations aren't real either: a drone request is acknowledged
 * `ACKNOWLEDGE_AFTER` after it's sent and the drone is overhead
 * `AIRBORNE_AFTER` after that. Those steps are filled in lazily whenever an
 * incident is read, so nothing runs in the background.
 */

const ACKNOWLEDGE_AFTER = 8_000;
const AIRBORNE_AFTER = 20_000;

interface Store {
    live: Map<string, LiveIncident>;
    resolved: Incident[];
    /** Next live incident number, shown as INC-0042 and up. */
    seq: number;
}

const g = globalThis as typeof globalThis & { __aerionicCommand?: Store };

/** One store per server process; `globalThis` keeps it across dev hot reloads. */
function store(): Store {
    if (!g.__aerionicCommand) {
        g.__aerionicCommand = { live: new Map(), resolved: [], seq: 42 };
        seedDemoIncident(g.__aerionicCommand);
    }
    return g.__aerionicCommand;
}

/** So the console never starts empty: a person at Ardley's main gate, 42 seconds ago. */
function seedDemoIncident(s: Store) {
    const site = DEMO_SITES[0];
    const camera = site.cameras[0];
    const incident = create(s, {
        site,
        cameraId: camera.id,
        type: "Perimeter breach",
        description: "Person detected at the gate line by camera analytics.",
        reportedBy: "Camera analytics",
        test: false,
        at: Date.now() - 42_000,
    });
    s.live.set(incident.id, incident);
}

interface OpenOptions {
    site: Property;
    cameraId: string;
    type: IncidentType;
    description: string;
    reportedBy: string;
    test: boolean;
    at?: number;
}

function create(s: Store, { site, cameraId, type, description, reportedBy, test, at = Date.now() }: OpenOptions): LiveIncident {
    const camera = site.cameras.find((c) => c.id === cameraId) ?? site.cameras[0];
    const id = `INC-${String(s.seq++).padStart(4, "0")}`;

    return {
        id,
        propertyId: site.id,
        propertyName: site.name,
        address: site.address,
        cameraId: camera.id,
        zone: camera.zone,
        type,
        openedAt: at,
        test,
        description,
        reportedBy,
        assignedTo: DEMO_OPERATOR.name,
        classification: null,
        classifiedAt: null,
        drone: {
            stage: "idle",
            unit: site.aerialPartner === "Not configured" ? "No drone configured" : "DJI Dock 3",
            battery: 82,
            requestedAt: null,
            acknowledgedAt: null,
            airborneAt: null,
        },
        requests: [],
        events: [
            {
                kind: "alert",
                at,
                title: `${test ? "Test incident raised" : type} on ${camera.id}`,
                detail: `${camera.zone} · ${reportedBy}`,
            },
            { kind: "note", at, title: "Description", detail: description },
        ],
    };
}

function log(incident: LiveIncident, event: IncidentEvent) {
    incident.events.push(event);
    incident.events.sort((a, b) => a.at - b.at);
}

/** Fills in the flight-operations steps that are due by now. */
function advance(incident: LiveIncident, now = Date.now()) {
    const { drone } = incident;
    if (drone.stage === "requested" && drone.requestedAt && now >= drone.requestedAt + ACKNOWLEDGE_AFTER) {
        drone.stage = "acknowledged";
        drone.acknowledgedAt = drone.requestedAt + ACKNOWLEDGE_AFTER;
        log(incident, {
            kind: "drone",
            at: drone.acknowledgedAt,
            title: "Receipt acknowledged",
            detail: "Flight operations confirmed the request. This is not confirmation the drone has launched.",
        });
    }
    if (drone.stage === "acknowledged" && drone.acknowledgedAt && now >= drone.acknowledgedAt + AIRBORNE_AFTER) {
        drone.stage = "airborne";
        drone.airborneAt = drone.acknowledgedAt + AIRBORNE_AFTER;
        log(incident, {
            kind: "drone",
            at: drone.airborneAt,
            title: "Aerial video available",
            detail: `${drone.unit} on scene over the ${incident.zone}. Video shared by the flight operator.`,
        });
    }
    return incident;
}

export function listLive(): LiveIncident[] {
    return [...store().live.values()].map((i) => advance(i)).sort((a, b) => b.openedAt - a.openedAt);
}

export function findLive(id: string): LiveIncident | undefined {
    const incident = store().live.get(id);
    return incident && advance(incident);
}

export function resolvedFor(propertyId: string): Incident[] {
    return store().resolved.filter((i) => i.propertyId === propertyId);
}

export function openIncident(options: Omit<OpenOptions, "at">): LiveIncident {
    const s = store();
    const incident = create(s, options);
    s.live.set(incident.id, incident);
    return incident;
}

export function classify(id: string, classification: Classification, by: string) {
    const incident = findLive(id);
    if (!incident) return;
    const now = Date.now();
    incident.classification = classification;
    incident.classifiedAt ??= now;
    log(incident, { kind: "review", at: now, title: `Reviewed · ${classification}`, detail: by });
}

export function requestDrone(id: string, by: string) {
    const incident = findLive(id);
    if (!incident || incident.drone.stage !== "idle") return;
    const now = Date.now();
    incident.drone.stage = "requested";
    incident.drone.requestedAt = now;
    log(incident, { kind: "drone", at: now, title: "Drone requested", detail: `Sent to ${incident.drone.unit} by ${by}` });
}

const REQUEST_KIND: Record<ResponseRequest, IncidentEvent["kind"]> = {
    Spotlight: "drone",
    "Voice challenge": "drone",
    "Drone siren": "drone",
    "Site alarm": "note",
    "Dispatch security": "note",
    "Call police": "police",
};

export function requestResponse(id: string, kind: ResponseRequest, by: string) {
    const incident = findLive(id);
    if (!incident || incident.requests.some((r) => r.kind === kind)) return;
    // deterrence comes from the drone, so it has to be overhead
    if ((DETERRENCE_REQUESTS as readonly string[]).includes(kind) && incident.drone.stage !== "airborne") return;
    const now = Date.now();
    incident.requests.push({ kind, at: now });
    log(incident, { kind: REQUEST_KIND[kind], at: now, title: `${kind} requested`, detail: by });
}

/** Closes the incident and files it with the property's history. */
export function resolve(id: string, outcome: Outcome, note: string, by: string): Incident | undefined {
    const s = store();
    const incident = findLive(id);
    if (!incident) return undefined;

    const now = Date.now();
    if (note) log(incident, { kind: "note", at: now, title: "Operator note", detail: note });
    log(incident, { kind: "done", at: now, title: "Incident resolved", detail: `Outcome recorded: ${outcome}. ${by}` });

    const police = outcome === "Passed to police" || incident.requests.some((r) => r.kind === "Call police");
    const policeRef = police ? `TVP/${40_000_000 + Math.floor(Math.random() * 9e6)}` : null;
    const aerial = incident.drone.stage === "airborne";

    const evidence: Evidence[] = [
        { name: `${incident.id}_${incident.cameraId}.mp4`, label: "CCTV clip", size: "2.4 MB", kind: "video" },
        ...(aerial ? [{ name: `${incident.id}_UAV.mp4`, label: "Aerial footage", size: "8.1 MB", kind: "drone" as const }] : []),
        { name: `${incident.id}_timeline.pdf`, label: "Timeline", size: "0.2 MB", kind: "file" },
        ...(policeRef ? [{ name: `${policeRef.replace("/", "-")}.pdf`, label: "Police reference", size: "0.1 MB", kind: "file" as const }] : []),
    ];

    const record: Incident = {
        id: incident.id,
        propertyId: incident.propertyId,
        propertyName: incident.propertyName,
        address: incident.address,
        at: incident.openedAt,
        type: incident.type,
        outcome,
        cameraId: incident.cameraId,
        zone: incident.zone,
        aerial,
        reviewSeconds: Math.round(((incident.classifiedAt ?? now) - incident.openedAt) / 1000),
        durationSeconds: Math.round((now - incident.openedAt) / 1000),
        status: outcome === "Passed to police" ? "Closed" : "Resolved",
        policeRef,
        events: incident.events,
        evidence,
        test: incident.test,
    };

    s.live.delete(id);
    s.resolved.unshift(record);
    return record;
}

