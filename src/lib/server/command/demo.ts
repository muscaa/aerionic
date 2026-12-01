import { hash, pick, seeded, weighted, type Random } from "@shared/random";
import { formatDuration } from "@shared/format";
import {
    INCIDENT_TYPES,
    type Camera,
    type Evidence,
    type Incident,
    type IncidentEvent,
    type Operator,
    type Outcome,
    type Owner,
    type Property,
} from "@type/command";

/**
 * Seeded stand-in for the portal backend. Every value is derived from the
 * property's seed, so a given property shows the same incidents on every
 * request; only their dates move, staying relative to today.
 */

const OUTCOME_WEIGHTS = [
    ["False alarm", 3],
    ["Resolved on site", 2],
    ["Intruder left site", 3],
    ["Passed to police", 2],
    ["Authorised vehicle", 2],
    ["Equipment fault", 1],
] as const satisfies readonly (readonly [Outcome, number])[];

const DAY = 86_400_000;

const camera = (
    index: number,
    zone: Camera["zone"],
    model: string,
    state: Camera["state"] = "Online"
): Camera => ({ id: `CAM-${index}`, zone, model, state });

const HIKVISION = "Hikvision DS-2CD2386G2-ISU";
const AXIS = "Axis P1455-LE";
const THERMAL = "Hikvision DS-2TD2628 thermal";

/** Every site in the operator's workspace; owners see the ones their company owns. */
export const DEMO_SITES: Property[] = [
    {
        id: "P-ARD",
        name: "Ardley Distribution Park",
        kind: "Logistics & warehouse",
        address: "Ardley, Bicester OX27 7QT",
        region: "Oxfordshire",
        seed: 21,
        road: "A43",
        retentionDays: 60,
        customerSince: "2025",
        ownerCompany: "Ardley Estates Ltd",
        status: "monitoring",
        supervision: "24/7 remote monitoring",
        aerialPartner: "Skyline Aerial Systems",
        recording: "Continuous · 60 day retention",
        connection: "Fibre + 4G failover",
        cameras: [
            camera(1, "Main gate", HIKVISION),
            camera(2, "Trailer park", AXIS, "Degraded"),
            camera(3, "North fence line", AXIS),
            camera(4, "Loading bay", HIKVISION),
        ],
    },
    {
        id: "P-BLK",
        name: "Blackthorn Vehicle Compound",
        kind: "Vehicle compound",
        address: "Blackthorn Rd, Bicester OX25 1TS",
        region: "Oxfordshire",
        seed: 44,
        road: "A421",
        retentionDays: 90,
        customerSince: "2025",
        ownerCompany: "Ardley Estates Ltd",
        status: "monitoring",
        supervision: "Night cover 18:00–06:00",
        aerialPartner: "Skyline Aerial Systems",
        recording: "Pre-event buffer ready",
        connection: "Online",
        cameras: [
            camera(1, "Main gate", HIKVISION),
            camera(2, "Car park", AXIS),
            camera(3, "Rear compound", AXIS),
        ],
    },
    {
        id: "P-MST",
        name: "Middleton Stoney",
        kind: "Construction site",
        address: "Middleton Stoney, Bicester OX25 4AE",
        region: "Oxfordshire",
        seed: 7,
        road: "M40",
        retentionDays: 30,
        customerSince: "2026",
        ownerCompany: "Stoney Developments Ltd",
        status: "monitoring",
        supervision: "Supervised field test",
        aerialPartner: "External flight operator",
        recording: "Pre-event buffer ready",
        connection: "Online",
        cameras: [camera(1, "Main gate", HIKVISION), camera(2, "East yard", HIKVISION)],
    },
    {
        id: "P-KTP",
        name: "Kirtlington Plant Depot",
        kind: "Industrial site",
        address: "Station Rd, Kirtlington OX5 3JQ",
        region: "Oxfordshire",
        seed: 63,
        road: "B4030",
        retentionDays: 30,
        customerSince: "2025",
        ownerCompany: "Kirtlington Plant Hire",
        status: "attention",
        supervision: "Out-of-hours cover",
        aerialPartner: "External flight operator",
        recording: "Pre-event buffer ready",
        connection: "4G router · weak signal",
        cameras: [
            camera(1, "East yard", THERMAL),
            camera(2, "Loading bay", AXIS, "Offline"),
        ],
    },
    {
        id: "P-WME",
        name: "Weston Manor Estate",
        kind: "Estate",
        address: "Weston-on-the-Green OX25 3QL",
        region: "Oxfordshire",
        seed: 88,
        road: "B430",
        retentionDays: 14,
        customerSince: "2026",
        ownerCompany: "Weston Manor Trust",
        status: "monitoring",
        supervision: "Alarm-only overwatch",
        aerialPartner: "External flight operator",
        recording: "Pre-event buffer ready",
        connection: "Online",
        cameras: [camera(1, "Office entrance", HIKVISION), camera(2, "Car park", HIKVISION)],
    },
    {
        id: "P-BCW",
        name: "Banbury Cross Works",
        kind: "Industrial site",
        address: "Wildmere Rd, Banbury OX16 3JU",
        region: "Oxfordshire",
        seed: 105,
        road: "A422",
        retentionDays: 30,
        customerSince: "2026",
        ownerCompany: "Banbury Cross Manufacturing",
        status: "paused",
        supervision: "Commissioning",
        aerialPartner: "Not configured",
        recording: "Not configured",
        connection: "Awaiting install",
        cameras: [
            camera(1, "Loading bay", THERMAL, "Offline"),
            camera(2, "Rear compound", AXIS, "Offline"),
        ],
    },
];

export const DEMO_OWNER: Owner = {
    name: "Helen Marsh",
    email: "demo@ardleypark.co.uk",
    company: "Ardley Estates Ltd",
    notifications: {
        incidentOpened: true,
        passedToPolice: true,
        weeklySummary: false,
    },
    properties: DEMO_SITES.filter((site) => site.ownerCompany === "Ardley Estates Ltd"),
};

export const DEMO_OPERATOR: Operator = {
    name: "Stefan Hoffelner",
    email: "stefan@aerionic.co.uk",
    company: "Aerionic",
    title: "Operator",
};

export function generateIncidents(property: Property): Incident[] {
    const random = seeded(property.seed + hash(property.id));
    const count = 9 + Math.floor(random() * 5);
    const firstId = 1000 + (hash(property.id) % 6000);

    const midnight = new Date();
    midnight.setHours(0, 0, 0, 0);

    const incidents: Incident[] = [];
    for (let i = 0; i < count; i++) {
        const daysAgo = 1 + Math.floor((i / count) * 150 + random() * 8);
        // most alarms land overnight, between 22:00 and 06:00
        const hour =
            random() < 0.78
                ? (22 + Math.floor(random() * 8)) % 24
                : 6 + Math.floor(random() * 15);
        const at =
            midnight.getTime() -
            daysAgo * DAY +
            hour * 3_600_000 +
            Math.floor(random() * 60) * 60_000 +
            Math.floor(random() * 60) * 1000;

        const outcome = weighted(random, OUTCOME_WEIGHTS);
        const cam = pick(random, property.cameras);
        const aerial =
            outcome !== "Equipment fault" &&
            outcome !== "Authorised vehicle" &&
            random() < 0.55;
        const id = `INC-${firstId + i * 17 + Math.floor(random() * 9)}`;
        const policeRef =
            outcome === "Passed to police"
                ? `TVP/${40_000_000 + Math.floor(random() * 9e6)}`
                : null;

        const base = {
            id,
            propertyId: property.id,
            propertyName: property.name,
            address: property.address,
            at,
            type: pick(random, INCIDENT_TYPES),
            outcome,
            cameraId: cam.id,
            zone: cam.zone,
            aerial,
            reviewSeconds: 18 + Math.floor(random() * 70),
            status: outcome === "Passed to police" ? "Closed" : "Resolved",
            policeRef,
        } satisfies Omit<Incident, "events" | "evidence" | "durationSeconds">;

        const eventRandom = seeded(property.seed * 31 + i * 7 + 1);
        const events = buildEvents(base, eventRandom);
        const endedAt = events[events.length - 1].at;

        incidents.push({
            ...base,
            events,
            durationSeconds: Math.round((endedAt - at) / 1000),
            evidence: buildEvidence(base, eventRandom),
        });
    }

    return incidents.sort((a, b) => b.at - a.at);
}

type IncidentBase = Omit<Incident, "events" | "evidence" | "durationSeconds">;

function buildEvents(incident: IncidentBase, random: Random): IncidentEvent[] {
    const events: IncidentEvent[] = [];
    let at = incident.at;
    const after = (seconds: number) => (at += seconds * 1000);
    const push = (kind: IncidentEvent["kind"], title: string, detail: string) =>
        events.push({ kind, at, title, detail });

    push(
        "alert",
        `Alert raised on ${incident.cameraId}`,
        `${incident.type} detected in ${incident.zone}. Footage queued for operator review.`
    );

    after(incident.reviewSeconds);
    push(
        "review",
        "Reviewed by Aerionic operator",
        `Live footage and the 20 seconds before the alert were checked. Time to review: ${formatDuration(incident.reviewSeconds)}.`
    );

    const { outcome } = incident;
    if (
        outcome === "False alarm" ||
        outcome === "Authorised vehicle" ||
        outcome === "Equipment fault"
    ) {
        after(40 + Math.floor(random() * 80));
        if (outcome === "Authorised vehicle") {
            push("note", "Vehicle identified as authorised", "Registration matched the approved list for this property.");
        } else if (outcome === "Equipment fault") {
            push("note", "Camera fault identified", "Engineer visit logged. Camera health restored.");
        } else {
            push("note", "No threat found", "Movement attributed to wildlife and weather. No action needed.");
        }
    } else {
        if (incident.aerial) {
            after(100 + Math.floor(random() * 60));
            push("drone", "Aerial unit requested", `Optical and thermal drone launched to check the ${incident.zone} area.`);
            after(180 + Math.floor(random() * 120));
            push(
                "drone",
                "Aerial unit on scene",
                `Perimeter swept. ${outcome === "Intruder left site" ? "Subject seen leaving the site." : "Subject confirmed on site."}`
            );
        } else {
            after(90 + Math.floor(random() * 90));
            push("note", "Audio challenge issued", "Talk-down message played over the site speaker.");
        }

        if (incident.policeRef) {
            after(60 + Math.floor(random() * 60));
            push("police", "Police contacted", `Incident passed to Thames Valley Police. Reference ${incident.policeRef}.`);
        } else if (outcome === "Intruder left site") {
            after(120 + Math.floor(random() * 120));
            push("note", "Site confirmed clear", "Subject left the site. Perimeter checked and secured.");
        } else {
            after(120 + Math.floor(random() * 120));
            push("note", "Resolved on site", "Handled by the on-site keyholder.");
        }
    }

    after(60 + Math.floor(random() * 120));
    push("done", "Incident closed", `Outcome recorded: ${outcome}. Evidence retained.`);

    return events;
}

function buildEvidence(incident: IncidentBase, random: Random): Evidence[] {
    const evidence: Evidence[] = [
        {
            name: `${incident.id}_${incident.cameraId}.mp4`,
            label: "CCTV clip",
            size: `${(8 + Math.floor(random() * 30)) / 10} MB`,
            kind: "video",
        },
    ];
    if (incident.aerial) {
        evidence.push({
            name: `${incident.id}_UAV.mp4`,
            label: "Aerial footage",
            size: `${(30 + Math.floor(random() * 80)) / 10} MB`,
            kind: "drone",
        });
    }
    evidence.push({
        name: `${incident.id}_timeline.pdf`,
        label: "Timeline",
        size: "0.2 MB",
        kind: "file",
    });
    if (incident.policeRef) {
        evidence.push({
            name: `${incident.policeRef.replace("/", "-")}.pdf`,
            label: "Police reference",
            size: "0.1 MB",
            kind: "file",
        });
    }
    return evidence;
}
