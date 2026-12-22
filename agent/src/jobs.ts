/**
 * The work the agent sends to the app, kept in its state file until it's done, so nothing is lost while the app (or
 * the internet) is down: alarms first, then each alarm's snapshot and clip, uploaded straight to storage and then
 * deleted from Frigate. Two lanes: alarms never wait behind a clip uploading.
 *
 * Failures are retried with growing pauses for up to a day (Frigate keeps alert recordings about that long); answers
 * the app won't change its mind on (`Refused`) drop the job.
 */
import { randomUUID } from "node:crypto";
import type { Alarm } from "@shared/agent";
import { cloud, Refused, upload } from "./cloud";
import * as frigate from "./frigate";
import { save, state } from "./state";

/** Longest clip kept: a long incident gets its first minutes. */
const MAX_CLIP_SECONDS = 5 * 60;
/** How long after a review ends Frigate has its last segments saved, on top of the post-capture. */
export const SEGMENT_DELAY = 20;
const GIVE_UP_AFTER = 24 * 60 * 60_000;
const MAX_PAUSE = 5 * 60_000;

interface Base {
    id: string;
    created: number;
    tries: number;
    /** not before this, ms */
    next: number;
}

export type Job = Base &
    (
        | { kind: "alarm"; alarm: Alarm }
        | { kind: "snapshot"; externalId: string; cameraId: string; eventId: string; at: number }
        | {
              kind: "clip";
              externalId: string;
              cameraId: string;
              /** Frigate's camera name */
              camera: string;
              /** seconds since the epoch */
              start: number;
              end: number;
              /** the review's detections, deleted from Frigate once the clip is up */
              detections: string[];
          }
    );

type NewJob = Job extends infer J ? (J extends Job ? Omit<J, keyof Base> & { next?: number } : never) : never;

export function enqueue(job: NewJob) {
    const now = Date.now();
    state.jobs.push({ id: randomUUID(), created: now, tries: 0, ...job, next: job.next ?? now } as Job);
    save();
    kick();
}

const lane = (job: Job) => (job.kind === "alarm" ? "alarms" : "evidence");

/** Whether the alarm the evidence is for has been answered, ignored, or is still waiting to be sent. */
function alarmStatus(externalId: string) {
    if (state.jobs.some((job) => job.kind === "alarm" && job.alarm.externalId === externalId)) return "pending";
    const known = state.alarms[externalId];
    if (!known) return "unknown";
    return known.outcome === "ignored" ? "ignored" : "accepted";
}

async function sendAlarm(alarm: Alarm) {
    const reply = await cloud.alarm(alarm);
    state.alarms[alarm.externalId] = { outcome: reply.outcome, at: Date.now() };
    console.log(`[alarms] ${alarm.externalId}: ${reply.outcome}${reply.incident ? ` ${reply.incident}` : ""}${reply.reason ? ` (${reply.reason})` : ""}`);
}

/** Asks the app where to put the file, uploads it there, and confirms. False when the app doesn't want it. */
async function sendEvidence(
    request: Parameters<typeof cloud.evidence>[0],
    body: ArrayBuffer | ReadableStream<Uint8Array>,
    length?: number,
) {
    const reply = await cloud.evidence(request);
    if (!reply.accepted) {
        console.log(`[evidence] ${request.kind} for ${request.externalId} not wanted: ${reply.reason}`);
        return false;
    }
    await upload(reply.uploadUrl, request.contentType, body, length);
    await cloud.uploaded(reply.id);
    console.log(`[evidence] ${request.kind} for ${request.externalId} uploaded`);
    return true;
}

/** Does the job; "wait" leaves it for later without counting a try. */
async function work(job: Job): Promise<"done" | "wait"> {
    if (job.kind === "alarm") {
        await sendAlarm(job.alarm);
        return "done";
    }

    const status = alarmStatus(job.externalId);
    if (status === "pending") return "wait";
    if (status !== "accepted") {
        if (job.kind === "clip") await frigate.forget(job.detections);
        return "done";
    }

    if (job.kind === "snapshot") {
        const image = await frigate.snapshot(job.eventId);
        if (!image) throw new Error(`Frigate has no snapshot for ${job.eventId} yet`);
        await sendEvidence({ externalId: job.externalId, cameraId: job.cameraId, kind: "snapshot", contentType: "image/jpeg", capturedAt: job.at }, image);
        return "done";
    }

    const end = Math.min(job.end, job.start + MAX_CLIP_SECONDS);
    const video = await frigate.clip(job.camera, job.start, end);
    if (!video) throw new Error(`Frigate has no recording of ${job.camera} for ${job.externalId} yet`);
    // as it comes when Frigate says how big it is; otherwise read whole first (storage needs the size up front)
    const body = video.length === undefined ? await new Response(video.body).arrayBuffer() : video.body;
    await sendEvidence(
        { externalId: job.externalId, cameraId: job.cameraId, kind: "clip", contentType: "video/mp4", capturedAt: Math.round(job.start * 1000) },
        body,
        video.length,
    );
    await frigate.forget(job.detections);
    return "done";
}

const busy = new Set<string>();
let timer: NodeJS.Timeout | undefined;

/** Runs the next due job of each lane that isn't busy. */
function kick() {
    clearTimeout(timer);
    const now = Date.now();
    for (const name of ["alarms", "evidence"]) {
        if (busy.has(name)) continue;
        const job = state.jobs.find((j) => lane(j) === name && j.next <= now && !(j.kind !== "alarm" && alarmStatus(j.externalId) === "pending"));
        if (!job) continue;
        busy.add(name);
        void run(job).finally(() => {
            busy.delete(name);
            kick();
        });
    }
    // the next one that isn't due yet
    const due = Math.min(...state.jobs.map((j) => j.next));
    if (Number.isFinite(due)) timer = setTimeout(kick, Math.max(1_000, due - now));
}

async function run(job: Job) {
    try {
        if ((await work(job)) === "wait") {
            job.next = Date.now() + 5_000;
        } else {
            state.jobs = state.jobs.filter((j) => j.id !== job.id);
        }
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        const tooOld = Date.now() - job.created > GIVE_UP_AFTER;
        if (error instanceof Refused || tooOld) {
            console.error(`[jobs] dropping ${job.kind} ${job.id}: ${message}`);
            state.jobs = state.jobs.filter((j) => j.id !== job.id);
            if (job.kind === "clip") await frigate.forget(job.detections).catch(() => {});
        } else {
            job.tries += 1;
            job.next = Date.now() + Math.min(5_000 * 2 ** (job.tries - 1), MAX_PAUSE);
            console.error(`[jobs] ${job.kind} ${job.id} failed (try ${job.tries}), again in ${Math.round((job.next - Date.now()) / 1000)} s: ${message}`);
        }
    }
    // answers about alarms nothing waits on any more
    const cutoff = Date.now() - 2 * GIVE_UP_AFTER;
    for (const [id, known] of Object.entries(state.alarms)) {
        if (known.at < cutoff) delete state.alarms[id];
    }
    save();
}

/** Picks up whatever was left from before a restart. */
export function startJobs() {
    if (state.jobs.length) console.log(`[jobs] ${state.jobs.length} left from before`);
    kick();
}
