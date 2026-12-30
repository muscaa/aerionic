/**
 * What the app and a site's agent say to each other, checked on both sides with these schemas.
 *
 * KEEP THE TWO COPIES THE SAME: this file is in both repositories, at the same path (aerionic and aerionic-agent,
 * src/lib/shared/agent.ts). Change it in one, copy it to the other; `npm run check:protocol` in aerionic-agent diffs
 * them. Agents at sites update later than the app, so only add to it: a field an older agent doesn't send has to be
 * optional here, and nothing an older agent reads can be renamed or removed.
 *
 * The agent only ever calls the app, with its key in `x-api-key`:
 *
 * - GET  /api/agent/config          the site's cameras and settings (`agentConfig`)
 * - GET  /api/agent/events          a server-sent event stream: `config` whenever that changes, and once on connecting
 * - POST /api/agent/heartbeat       alive, and how each camera's stream is (`heartbeat`), every minute
 * - POST /api/agent/alarms          a detection alert (`alarm`), answered with the incident it went to
 * - POST /api/agent/evidence        about to upload a snapshot or clip for an alarm (`evidenceRequest`): where to PUT it
 * - POST /api/agent/evidence/<id>   the upload finished
 */
import { z } from "zod";

export const AGENT_KEY_HEADER = "x-api-key";

/** MediaMTX path and Frigate camera names: `cam-<camera id>`, and `cam-<camera id>-detect` for the detect stream. */
export function streamName(cameraId: string, detect = false) {
    return `cam-${cameraId}${detect ? "-detect" : ""}`;
}

export const agentConfig = z.object({
    site: z.object({
        id: z.uuid(),
        code: z.string(),
        name: z.string(),
        /** how much of what came before and after an alert its clip covers */
        preEventSeconds: z.number().int().min(0),
        postEventSeconds: z.number().int().min(0),
    }),
    cameras: z.array(
        z.object({
            id: z.uuid(),
            /** "CAM-1 · Main gate", for logs */
            label: z.string(),
            streamUrl: z.string(),
            /** a smaller stream for detection; null to detect on the full one */
            detectStreamUrl: z.string().nullable(),
        }),
    ),
    /** changes whenever anything above does */
    revision: z.string(),
});
export type AgentConfig = z.infer<typeof agentConfig>;

export const heartbeat = z.object({
    version: z.string().max(64),
    /** the config revision the agent has applied */
    revision: z.string().max(64).nullable(),
    /** whether each camera's stream is coming through, by camera id */
    cameras: z.record(z.uuid(), z.boolean()),
});
export type Heartbeat = z.infer<typeof heartbeat>;

export const heartbeatReply = z.object({ revision: z.string() });

export const alarm = z.object({
    cameraId: z.uuid(),
    labels: z.array(z.string().max(64)).max(32),
    zones: z.array(z.string().max(128)).max(32),
    source: z.literal("frigate"),
    /** the alarm's id at its source, `frigate:<review id>`: the same alarm sent again changes nothing */
    externalId: z.string().min(1).max(200),
    /** ms since the epoch */
    at: z.number().int().positive(),
});
export type Alarm = z.infer<typeof alarm>;

export const alarmReply = z.object({
    outcome: z.enum(["opened", "added", "duplicate", "ignored"]),
    /** the incident it went to: INC-0042; absent when ignored */
    incident: z.string().optional(),
    reason: z.string().optional(),
});
export type AlarmReply = z.infer<typeof alarmReply>;

export const EVIDENCE_TYPES = {
    snapshot: ["image/jpeg"],
    clip: ["video/mp4"],
} as const;

/** Largest upload accepted, per kind; checked once it's uploaded. */
export const EVIDENCE_MAX_BYTES = {
    snapshot: 10 * 1024 * 1024,
    clip: 1024 * 1024 * 1024,
} as const;

export const evidenceRequest = z.object({
    /** the alarm it's for, as sent to /api/agent/alarms */
    externalId: z.string().min(1).max(200),
    cameraId: z.uuid(),
    kind: z.enum(["snapshot", "clip"]),
    contentType: z.enum([...EVIDENCE_TYPES.snapshot, ...EVIDENCE_TYPES.clip]),
    /** ms since the epoch: the snapshot's moment, or the clip's start */
    capturedAt: z.number().int().positive(),
});
export type EvidenceRequest = z.infer<typeof evidenceRequest>;

export const evidenceReply = z.discriminatedUnion("accepted", [
    /** PUT the file to uploadUrl, with its Content-Type, then POST /api/agent/evidence/<id> */
    z.object({ accepted: z.literal(true), id: z.uuid(), uploadUrl: z.url() }),
    /** nothing to upload: the alarm was ignored, or there's no storage */
    z.object({ accepted: z.literal(false), reason: z.string() }),
]);
export type EvidenceReply = z.infer<typeof evidenceReply>;
