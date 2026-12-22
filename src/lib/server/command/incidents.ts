/**
 * Incidents, from the database: live ones being handled, and resolved ones filed with their site's history. Callers
 * check who may see or change what; nothing here does.
 *
 * Flight operations aren't connected yet: a drone request is acknowledged `ACKNOWLEDGE_AFTER` after it's sent and the
 * drone is overhead `AIRBORNE_AFTER` after that. Those steps are worked out from the request's time when an incident is
 * read, and written to its timeline when it's resolved. TODO: real acknowledgements from flight operations.
 */
import { and, asc, desc, eq, inArray, isNotNull, isNull, sql } from "drizzle-orm";

import { db } from "@server/db";
import { camera as cameraTable, evidence as evidenceTable, incident, incidentAlarm, incidentEvent, site } from "@server/db/schema";
import {
    CLASSIFICATIONS,
    DETERRENCE_REQUESTS,
    INCIDENT_TYPES,
    OUTCOMES,
    RESPONSE_REQUESTS,
    type Classification,
    type DroneStage,
    type Evidence,
    type Incident,
    type IncidentEvent,
    type IncidentEventKind,
    type IncidentType,
    type LiveIncident,
    type Outcome,
    type Property,
    type ResponseRequest,
} from "@type/command";

const ACKNOWLEDGE_AFTER = 8_000;
const AIRBORNE_AFTER = 20_000;

type IncidentRow = typeof incident.$inferSelect;
type SiteInfo = { name: string; address: string; postcode: string | null };
type EvidenceRow = { id: string; kind: string; contentType: string; size: number | null; capturedAt: Date; camera: number | null };

/** INC-0042 */
export function incidentCode(number: number) {
    return `INC-${String(number).padStart(4, "0")}`;
}

/** The number in INC-0042; undefined for anything else. */
function parseCode(code: string) {
    const match = /^INC-(\d{1,9})$/i.exec(code);
    return match ? Number(match[1]) : undefined;
}

function oneOf<const T extends readonly string[]>(options: T, value: string | null, fallback: T[number]): T[number] {
    return value !== null && options.includes(value) ? value : fallback;
}

const EVENT_KINDS = ["alert", "review", "note", "drone", "police", "done"] as const satisfies readonly IncidentEventKind[];

/** Where the simulated flight is at `now`, and the timeline entries for the steps it has reached. */
function droneState(row: IncidentRow, now: number) {
    const requestedAt = row.droneRequestedAt?.getTime() ?? null;
    const acknowledgedAt = requestedAt !== null && now >= requestedAt + ACKNOWLEDGE_AFTER ? requestedAt + ACKNOWLEDGE_AFTER : null;
    const airborneAt = acknowledgedAt !== null && now >= acknowledgedAt + AIRBORNE_AFTER ? acknowledgedAt + AIRBORNE_AFTER : null;
    const stage: DroneStage = airborneAt ? "airborne" : acknowledgedAt ? "acknowledged" : requestedAt ? "requested" : "idle";

    const events: IncidentEvent[] = [];
    if (acknowledgedAt) {
        events.push({
            kind: "drone",
            at: acknowledgedAt,
            title: "Receipt acknowledged",
            detail: "Flight operations confirmed the request. This is not confirmation the drone has launched.",
        });
    }
    if (airborneAt) {
        events.push({
            kind: "drone",
            at: airborneAt,
            title: "Aerial video available",
            detail: `${row.droneUnit} on scene over the ${row.zone}. Video shared by the flight operator.`,
        });
    }
    return { stage, requestedAt, acknowledgedAt, airborneAt, events };
}

function address(info: SiteInfo) {
    return [info.address, info.postcode].filter(Boolean).join(" ");
}

function requests(row: IncidentRow) {
    return row.requests
        .filter((r): r is { kind: ResponseRequest; at: number } => (RESPONSE_REQUESTS as readonly string[]).includes(r.kind))
        .map(({ kind, at }) => ({ kind, at }));
}

/** "1.2 MB" */
function formatSize(bytes: number | null) {
    if (bytes === null) return null;
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

const EXTENSIONS: Record<string, string> = { "image/jpeg": "jpg", "image/webp": "webp", "image/png": "png", "video/mp4": "mp4" };

/** Where the app serves a piece of evidence from (it sends the browser on to storage), shown or downloaded. */
function evidenceHref(code: string, id: string) {
    return `/api/incidents/${code}/evidence/${id}`;
}

/** The incident's uploaded files as the record lists them, and the snapshot and clip to show first. */
function evidenceOf(code: string, rows: EvidenceRow[]) {
    const counts = new Map<string, number>();
    const files: Evidence[] = rows.map((row) => {
        const n = (counts.get(row.kind) ?? 0) + 1;
        counts.set(row.kind, n);
        const clip = row.kind === "clip";
        const camera = row.camera === null ? "" : ` · CAM-${row.camera}`;
        const name = `${code}_${row.kind}_${n}.${EXTENSIONS[row.contentType] ?? "bin"}`;
        return {
            name,
            label: `${clip ? "Clip" : "Detection snapshot"}${camera}`,
            size: formatSize(row.size),
            kind: clip ? "video" : "file",
            href: `${evidenceHref(code, row.id)}?download=${encodeURIComponent(name)}`,
        };
    });
    const first = (kind: string) => {
        const row = rows.find((r) => r.kind === kind);
        return row ? evidenceHref(code, row.id) : null;
    };
    return { files, snapshot: first("snapshot"), clip: first("clip") };
}

function toLive(row: IncidentRow, info: SiteInfo, stored: IncidentEvent[], kept: EvidenceRow[], now: number): LiveIncident {
    const drone = droneState(row, now);
    const { snapshot, clip } = evidenceOf(incidentCode(row.number), kept);
    return {
        id: incidentCode(row.number),
        propertyId: row.siteId,
        propertyName: info.name,
        address: address(info),
        cameraId: row.cameraLabel,
        cameraRef: row.cameraId,
        zone: row.zone,
        type: oneOf(INCIDENT_TYPES, row.type, INCIDENT_TYPES[0]),
        openedAt: row.openedAt.getTime(),
        test: row.test,
        description: row.description,
        reportedBy: row.reportedBy,
        assignedTo: row.assignedTo,
        classification: row.classification === null ? null : oneOf(CLASSIFICATIONS, row.classification, "Unknown"),
        classifiedAt: row.classifiedAt?.getTime() ?? null,
        drone: {
            stage: drone.stage,
            unit: row.droneUnit,
            // TODO: the drone's real battery once flight operations report it
            battery: 82,
            requestedAt: drone.requestedAt,
            acknowledgedAt: drone.acknowledgedAt,
            airborneAt: drone.airborneAt,
        },
        requests: requests(row),
        events: [...stored, ...drone.events].sort((a, b) => a.at - b.at),
        snapshot,
        clip,
    };
}

function toRecord(row: IncidentRow, info: SiteInfo, events: IncidentEvent[], kept: EvidenceRow[]): Incident {
    const code = incidentCode(row.number);
    const openedAt = row.openedAt.getTime();
    const resolvedAt = row.resolvedAt?.getTime() ?? openedAt;
    const outcome = oneOf(OUTCOMES, row.outcome, "Resolved on site");

    // only what's really kept: the site agent's uploads
    const { files, snapshot, clip } = evidenceOf(code, kept);

    return {
        id: code,
        propertyId: row.siteId,
        propertyName: info.name,
        address: address(info),
        at: openedAt,
        type: oneOf(INCIDENT_TYPES, row.type, INCIDENT_TYPES[0]),
        outcome,
        cameraId: row.cameraLabel,
        zone: row.zone,
        aerial: events.some((e) => e.title === "Aerial video available"),
        reviewSeconds: Math.round(((row.classifiedAt?.getTime() ?? resolvedAt) - openedAt) / 1000),
        durationSeconds: Math.round((resolvedAt - openedAt) / 1000),
        status: outcome === "Passed to police" ? "Closed" : "Resolved",
        policeRef: row.policeRef,
        events,
        evidence: files,
        test: row.test,
        snapshot,
        clip,
    };
}

/** Incident rows with their site's name and address, their stored timelines, and their uploaded evidence. */
async function load(where: ReturnType<typeof and>) {
    const rows = await db
        .select({ incident, name: site.name, address: site.address, postcode: site.postcode })
        .from(incident)
        .innerJoin(site, eq(site.id, incident.siteId))
        .where(where)
        .orderBy(desc(incident.openedAt));

    const ids = rows.map((r) => r.incident.id);
    const events = new Map<string, IncidentEvent[]>(ids.map((id) => [id, []]));
    if (ids.length) {
        const eventRows = await db
            .select()
            .from(incidentEvent)
            .where(inArray(incidentEvent.incidentId, ids))
            .orderBy(asc(incidentEvent.at));
        for (const e of eventRows) {
            events.get(e.incidentId)?.push({
                kind: oneOf(EVENT_KINDS, e.kind, "note"),
                at: e.at.getTime(),
                title: e.title,
                detail: e.detail,
            });
        }
    }
    const kept = new Map<string, EvidenceRow[]>(ids.map((id) => [id, []]));
    if (ids.length) {
        const evidenceRows = await db
            .select({
                id: evidenceTable.id,
                incidentId: evidenceTable.incidentId,
                kind: evidenceTable.kind,
                contentType: evidenceTable.contentType,
                size: evidenceTable.size,
                capturedAt: evidenceTable.capturedAt,
                camera: cameraTable.number,
            })
            .from(evidenceTable)
            .leftJoin(cameraTable, eq(cameraTable.id, evidenceTable.cameraId))
            .where(and(inArray(evidenceTable.incidentId, ids), isNotNull(evidenceTable.uploadedAt)))
            .orderBy(asc(evidenceTable.capturedAt));
        for (const { incidentId, ...e } of evidenceRows) kept.get(incidentId)?.push(e);
    }
    return rows.map(({ incident: row, ...info }) => ({ row, info, events: events.get(row.id) ?? [], kept: kept.get(row.id) ?? [] }));
}

/** Live incidents at these sites, newest first. */
export async function listLive(siteIds: string[]): Promise<LiveIncident[]> {
    if (!siteIds.length) return [];
    const now = Date.now();
    const rows = await load(and(inArray(incident.siteId, siteIds), isNull(incident.resolvedAt)));
    return rows.map(({ row, info, events, kept }) => toLive(row, info, events, kept, now));
}

/** Resolved incidents at these sites, newest first. */
export async function listResolved(siteIds: string[]): Promise<Incident[]> {
    if (!siteIds.length) return [];
    const rows = await load(and(inArray(incident.siteId, siteIds), isNotNull(incident.resolvedAt)));
    return rows.map(({ row, info, events, kept }) => toRecord(row, info, events, kept));
}

async function findRow(code: string) {
    const number = parseCode(code);
    if (number === undefined) return undefined;
    const [row] = await db.select().from(incident).where(eq(incident.number, number)).limit(1);
    return row;
}

/** A live incident by its code (INC-0042), at one of these sites. */
export async function findLive(code: string, siteIds: string[]): Promise<LiveIncident | undefined> {
    const number = parseCode(code);
    if (number === undefined || !siteIds.length) return undefined;
    const [found] = await load(and(eq(incident.number, number), inArray(incident.siteId, siteIds), isNull(incident.resolvedAt)));
    return found && toLive(found.row, found.info, found.events, found.kept, Date.now());
}

/** A resolved incident by its code (INC-0042), at one of these sites. */
export async function findResolved(code: string, siteIds: string[]): Promise<Incident | undefined> {
    const number = parseCode(code);
    if (number === undefined || !siteIds.length) return undefined;
    const [found] = await load(and(eq(incident.number, number), inArray(incident.siteId, siteIds), isNotNull(incident.resolvedAt)));
    return found && toRecord(found.row, found.info, found.events, found.kept);
}

/** An uploaded piece of an incident's evidence, with the incident's site: for serving it to who can see the site. */
export async function findEvidence(code: string, evidenceId: string) {
    const number = parseCode(code);
    if (number === undefined || !/^[0-9a-f-]{36}$/i.test(evidenceId)) return undefined;
    const [row] = await db
        .select({ siteId: incident.siteId, key: evidenceTable.key, contentType: evidenceTable.contentType, kind: evidenceTable.kind })
        .from(evidenceTable)
        .innerJoin(incident, eq(incident.id, evidenceTable.incidentId))
        .where(and(eq(evidenceTable.id, evidenceId), eq(incident.number, number), isNotNull(evidenceTable.uploadedAt)))
        .limit(1);
    return row;
}

/** The incident an alarm opened or was added to, by the alarm's id at its source. */
export async function findIncidentByAlarm(externalId: string) {
    const [row] = await db
        .select({ id: incident.id, number: incident.number, siteId: incident.siteId })
        .from(incidentAlarm)
        .innerJoin(incident, eq(incident.id, incidentAlarm.incidentId))
        .where(eq(incidentAlarm.externalId, externalId))
        .limit(1);
    return row && { id: row.id, code: incidentCode(row.number), siteId: row.siteId };
}

async function addEvent(incidentId: string, event: IncidentEvent) {
    await db.insert(incidentEvent).values({ incidentId, kind: event.kind, at: new Date(event.at), title: event.title, detail: event.detail });
}

export interface OpenIncident {
    site: Property;
    /** the camera's database id; a site without cameras gets an incident for the whole site */
    cameraId: string | null;
    type: IncidentType;
    description: string;
    /** who or what raised it: an operator's name, or e.g. "Frigate · person 87%" */
    reportedBy: string;
    /** who handles it: the operator who opened it, or "" for an alarm nobody has taken yet */
    assignedTo: string;
    test: boolean;
    source?: string;
    externalId?: string;
    at?: number;
}

/**
 * Opens a live incident and returns its code. Returns null when `externalId` already opened one: the same alarm
 * delivered twice, or to two app servers.
 */
export async function openIncident(options: OpenIncident): Promise<string | null> {
    const { site: where, cameraId, type, description, reportedBy, assignedTo, test, source = "manual", externalId, at = Date.now() } = options;
    const camera = where.cameras.find((c) => c.id === cameraId) ?? (cameraId === null ? undefined : where.cameras[0]);
    const label = camera?.code ?? "—";
    const zone = camera?.zone ?? "Whole site";

    return db.transaction(async (tx) => {
        const [created] = await tx
            .insert(incident)
            .values({
                siteId: where.id,
                cameraId: camera?.id ?? null,
                cameraLabel: label,
                zone,
                type,
                source,
                externalId: externalId ?? null,
                test,
                description,
                reportedBy,
                assignedTo,
                droneUnit: where.aerialPartner ? "DJI Dock 3" : "No drone configured",
                openedAt: new Date(at),
            })
            .onConflictDoNothing({ target: incident.externalId })
            .returning({ id: incident.id, number: incident.number });
        if (!created) return null;
        if (externalId) await tx.insert(incidentAlarm).values({ externalId, incidentId: created.id });

        await tx.insert(incidentEvent).values([
            {
                incidentId: created.id,
                kind: "alert",
                at: new Date(at),
                title: `${test ? "Test incident raised" : type} on ${camera ? label : "the whole site"}`,
                detail: `${zone} · ${reportedBy}`,
            },
            { incidentId: created.id, kind: "note", at: new Date(at), title: "Description", detail: description },
        ]);
        return incidentCode(created.number);
    });
}

/** A live incident's row by code, or undefined once it's resolved. */
async function liveRow(code: string) {
    const row = await findRow(code);
    return row && row.resolvedAt === null ? row : undefined;
}

/**
 * Adds an entry to a live incident's timeline, e.g. the same intruder seen again; with `externalId`, the alarm that
 * said so is recorded with it, once: the same alarm again adds nothing. Returns whether the entry was added.
 */
export async function noteOnLive(code: string, event: Omit<IncidentEvent, "at"> & { at?: number }, externalId?: string) {
    const row = await liveRow(code);
    if (!row) return false;
    return db.transaction(async (tx) => {
        if (externalId) {
            const [recorded] = await tx
                .insert(incidentAlarm)
                .values({ externalId, incidentId: row.id })
                .onConflictDoNothing()
                .returning({ externalId: incidentAlarm.externalId });
            if (!recorded) return false;
        }
        const at = event.at ?? Date.now();
        await tx.insert(incidentEvent).values({ incidentId: row.id, kind: event.kind, at: new Date(at), title: event.title, detail: event.detail });
        return true;
    });
}

/**
 * Records a file the site agent is about to upload for an incident, under `key` in storage; it counts as evidence
 * once `completeEvidence` confirms the upload.
 */
export async function addEvidence(values: { id: string; incidentId: string; cameraId: string | null; kind: "snapshot" | "clip"; key: string; contentType: string; capturedAt: number }) {
    await db.insert(evidenceTable).values({ ...values, capturedAt: new Date(values.capturedAt) });
}

/** A pending upload, with its incident's site, for the agent confirming it. */
export async function findPendingEvidence(id: string) {
    const [row] = await db
        .select({ id: evidenceTable.id, key: evidenceTable.key, kind: evidenceTable.kind, siteId: incident.siteId, uploadedAt: evidenceTable.uploadedAt })
        .from(evidenceTable)
        .innerJoin(incident, eq(incident.id, evidenceTable.incidentId))
        .where(eq(evidenceTable.id, id))
        .limit(1);
    return row;
}

export async function completeEvidence(id: string, size: number) {
    await db.update(evidenceTable).set({ size, uploadedAt: new Date() }).where(eq(evidenceTable.id, id));
}

/** Every evidence file kept for a site's incidents, uploaded or not: for deleting them from storage with the site. */
export async function siteEvidenceKeys(siteId: string) {
    const rows = await db
        .select({ key: evidenceTable.key })
        .from(evidenceTable)
        .innerJoin(incident, eq(incident.id, evidenceTable.incidentId))
        .where(eq(incident.siteId, siteId));
    return rows.map((row) => row.key);
}

/** Forgets an upload that didn't happen or wasn't allowed; its file, if any, is deleted by the caller. */
export async function dropEvidence(id: string) {
    await db.delete(evidenceTable).where(eq(evidenceTable.id, id));
}

export async function classify(code: string, classification: Classification, by: string) {
    const row = await liveRow(code);
    if (!row) return;
    const now = Date.now();
    await db
        .update(incident)
        .set({ classification, classifiedAt: row.classifiedAt ?? new Date(now) })
        .where(eq(incident.id, row.id));
    await addEvent(row.id, { kind: "review", at: now, title: `Reviewed · ${classification}`, detail: by });
}

export async function requestDrone(code: string, by: string) {
    const row = await liveRow(code);
    if (!row || row.droneRequestedAt) return;
    const now = Date.now();
    await db.update(incident).set({ droneRequestedAt: new Date(now) }).where(eq(incident.id, row.id));
    await addEvent(row.id, { kind: "drone", at: now, title: "Drone requested", detail: `Sent to ${row.droneUnit} by ${by}` });
}

const REQUEST_KIND: Record<ResponseRequest, IncidentEventKind> = {
    Spotlight: "drone",
    "Voice challenge": "drone",
    "Drone siren": "drone",
    "Site alarm": "note",
    "Dispatch security": "note",
    "Call police": "police",
};

export async function requestResponse(code: string, kind: ResponseRequest, by: string) {
    const row = await liveRow(code);
    if (!row || row.requests.some((r) => r.kind === kind)) return;
    // deterrence comes from the drone, so it has to be overhead
    if ((DETERRENCE_REQUESTS as readonly string[]).includes(kind) && droneState(row, Date.now()).stage !== "airborne") return;
    const now = Date.now();
    // TODO: requests are only recorded; nothing is sent to the drone, the site or the police yet
    await db
        .update(incident)
        .set({ requests: sql`${incident.requests} || ${JSON.stringify([{ kind, at: now }])}::jsonb` })
        .where(eq(incident.id, row.id));
    await addEvent(row.id, { kind: REQUEST_KIND[kind], at: now, title: `${kind} requested`, detail: by });
}

/** Closes the incident and files it with the site's history; returns its code, or undefined if it isn't live. */
export async function resolve(code: string, outcome: Outcome, note: string, policeRef: string, by: string) {
    const row = await liveRow(code);
    if (!row) return undefined;
    const now = Date.now();

    await db.transaction(async (tx) => {
        const events = [
            // the simulated flight's steps so far become part of the record
            ...droneState(row, now).events,
            ...(note ? [{ kind: "note" as const, at: now, title: "Operator note", detail: note }] : []),
            ...(policeRef ? [{ kind: "police" as const, at: now, title: "Police reference", detail: policeRef }] : []),
            { kind: "done" as const, at: now, title: "Incident resolved", detail: `Outcome recorded: ${outcome}. ${by}` },
        ];
        await tx.insert(incidentEvent).values(events.map((e) => ({ ...e, incidentId: row.id, at: new Date(e.at) })));
        await tx
            .update(incident)
            .set({ resolvedAt: new Date(now), outcome, policeRef: policeRef || null })
            .where(eq(incident.id, row.id));
    });
    return code;
}

/**
 * The live incident a camera already has, if one was opened within `windowMs`: repeat detections of the same
 * intruder are added to it instead of opening another.
 */
export async function findRecentLiveForCamera(cameraId: string, windowMs: number) {
    const [row] = await db
        .select({ number: incident.number, openedAt: incident.openedAt })
        .from(incident)
        .where(and(eq(incident.cameraId, cameraId), isNull(incident.resolvedAt), sql`${incident.openedAt} > now() - ${`${Math.round(windowMs / 1000)} seconds`}::interval`))
        .orderBy(desc(incident.openedAt))
        .limit(1);
    return row ? incidentCode(row.number) : undefined;
}
