/**
 * Alarms from a site's detection service (Frigate, so far, sent on by the site's agent) becoming incidents. Whatever
 * raised it, an alarm names a camera and what was seen; this decides whether it opens an incident, adds to one already
 * open, or is ignored. The same alarm sent again (the agent retrying) changes nothing and gets the same answer.
 */
import { findIncidentByAlarm, findRecentLiveForCamera, noteOnLive, openIncident } from "./incidents";
import { getCameraRow, getSiteById } from "./sites";
import type { IncidentType } from "@type/command";

/** Repeat alarms from the same camera within this long add to its open incident instead of opening another. */
const MERGE_WINDOW = 10 * 60_000;

const VEHICLES = new Set(["car", "truck", "motorcycle", "bus", "bicycle", "boat", "vehicle"]);

export interface Alarm {
    /** the Aerionic camera it came from */
    cameraId: string;
    /** what was seen: "person", "car"… */
    labels: string[];
    /** the detection service's zones it was seen in, e.g. "fence_line" */
    zones: string[];
    /** the detection service, e.g. "frigate" */
    source: string;
    /** the alarm's id at its source, e.g. `frigate:<review id>`: the same alarm is only counted once */
    externalId: string;
    /** ms since the epoch */
    at: number;
}

export type AlarmResult =
    | { outcome: "opened"; incident: string }
    | { outcome: "added"; incident: string }
    | { outcome: "duplicate"; incident: string }
    | { outcome: "ignored"; reason: string };

function incidentType(labels: string[]): IncidentType {
    if (labels.includes("person")) return "Intrusion alert";
    if (labels.some((label) => VEHICLES.has(label))) return "Vehicle on site out of hours";
    return "Intrusion alert";
}

/** "a person and a car" */
function describe(labels: string[]) {
    const names = [...new Set(labels)].map((label) => (/^[aeiou]/.test(label) ? `an ${label}` : `a ${label}`));
    if (names.length <= 1) return names[0] ?? "movement";
    return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

function where(zones: string[]) {
    return zones.length ? ` in ${zones.map((zone) => zone.replaceAll("_", " ")).join(", ")}` : "";
}

export async function raiseAlarm(alarm: Alarm): Promise<AlarmResult> {
    const known = await findIncidentByAlarm(alarm.externalId);
    if (known) return { outcome: "duplicate", incident: known.code };

    const camera = await getCameraRow(alarm.cameraId);
    if (!camera) return { outcome: "ignored", reason: `no camera ${alarm.cameraId}` };
    const site = await getSiteById(camera.siteId);
    if (!site) return { outcome: "ignored", reason: `camera ${alarm.cameraId} has no site` };
    // "Intake paused": the site isn't watched yet, or is switched off for now
    if (site.status === "paused") return { outcome: "ignored", reason: `${site.code} has intake paused` };

    const seen = `${describe(alarm.labels)}${where(alarm.zones)}`;
    const reportedBy = `Camera AI · ${[...new Set(alarm.labels)].join(", ") || "motion"}`;

    const open = await findRecentLiveForCamera(camera.id, MERGE_WINDOW);
    if (open) {
        const added = await noteOnLive(open, { kind: "alert", at: alarm.at, title: "Detected again", detail: `${seen} · ${reportedBy}` }, alarm.externalId);
        return added ? { outcome: "added", incident: open } : duplicate(alarm.externalId);
    }

    const code = await openIncident({
        site,
        cameraId: camera.id,
        type: incidentType(alarm.labels),
        description: `The camera's AI saw ${seen}.`,
        reportedBy,
        // nobody yet: an operator takes it from the console
        assignedTo: "",
        test: false,
        source: alarm.source,
        externalId: alarm.externalId,
        at: alarm.at,
    });
    return code ? { outcome: "opened", incident: code } : duplicate(alarm.externalId);
}

/** The same alarm, sent twice at once, got in first the other time. */
async function duplicate(externalId: string): Promise<AlarmResult> {
    const known = await findIncidentByAlarm(externalId);
    return known ? { outcome: "duplicate", incident: known.code } : { outcome: "ignored", reason: "the incident it went to has closed" };
}
