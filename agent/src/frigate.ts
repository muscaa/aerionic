/**
 * The site's Frigate: the camera AI. The agent writes the cameras into its config (each `cam-<id>`, reading its streams
 * from MediaMTX, with detection on) and leaves the rest alone: the detector, objects, and the zones and masks drawn in Frigate's own UI
 * stay as they are. Snapshots and clips are fetched from its internal API to be uploaded, then deleted from it.
 */
import { execFile } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { promisify } from "node:util";
import { parseDocument, type Document, YAMLMap } from "yaml";
import { streamName, type AgentConfig } from "@shared/agent";
import { env } from "./env";
import { save, state } from "./state";

const run = promisify(execFile);
const MANAGED = /^cam-[0-9a-f-]{36}$/;
/** Frigate's limits for how much of before and after an alert it keeps */
const MAX_PRE_CAPTURE = 60;
const MAX_POST_CAPTURE = 300;
/** Frigate scales the detect stream to the size it's given: wider than this is wasted work for the AI */
const MAX_DETECT_WIDTH = 1280;

/** The size Frigate detects at: the stream's own, or scaled down to MAX_DETECT_WIDTH (even numbers, for ffmpeg). */
function detectSize({ width, height }: { width: number; height: number }) {
    if (width <= MAX_DETECT_WIDTH) return { width, height };
    return { width: MAX_DETECT_WIDTH, height: Math.round((height * MAX_DETECT_WIDTH) / width / 2) * 2 };
}

async function api(path: string, init?: RequestInit & { timeout?: number }) {
    return fetch(`${env.FRIGATE_API_URL}${path}`, { ...init, signal: AbortSignal.timeout(init?.timeout ?? 10_000) });
}

/** Streams whose resolution couldn't be read, so each failure is reported once, not every half minute. */
const unreadable = new Set<string>();

/** The stream's resolution, from ffprobe (in the agent's image); remembered per source. Null while it can't be read. */
async function resolution(name: string, source: string) {
    const known = state.resolutions[source];
    if (known) return known;
    const url = `${env.MEDIAMTX_RTSP_URL}/${name}`;
    const fail = (why: string) => {
        if (!unreadable.has(name)) console.error(`[frigate] ${name} isn't added to Frigate yet: can't read its stream at ${url} (${why}); trying again every 30 s`);
        unreadable.add(name);
        return null;
    };
    try {
        const { stdout } = await run(
            "ffprobe",
            ["-v", "error", "-rtsp_transport", "tcp", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "json", url],
            { timeout: 15_000 },
        );
        const [stream] = (JSON.parse(stdout) as { streams?: { width?: number; height?: number }[] }).streams ?? [];
        if (!stream?.width || !stream.height) return fail("no video in it");
        state.resolutions[source] = { width: stream.width, height: stream.height };
        save();
        unreadable.delete(name);
        console.log(`[frigate] ${name} is ${stream.width}x${stream.height}`);
        return state.resolutions[source];
    } catch (error) {
        const { code, stderr, message } = error as { code?: string; stderr?: string; message?: string };
        return fail(code === "ENOENT" ? "ffprobe isn't installed" : (stderr || message || String(error)).trim().split("\n").at(-1) ?? "unknown");
    }
}

/** Sets `value` at `path` in the YAML map, creating maps on the way; leaves everything else in it as it was. */
function setIn(doc: Document, path: (string | number)[], value: unknown) {
    doc.setIn(path, doc.createNode(value));
}

/**
 * Frigate's config with the site's cameras in it. A camera joins once its detect stream has come through (Frigate is
 * told its resolution, so it never probes a stream at start-up, which hangs on one that's down).
 */
async function withCameras(text: string, config: AgentConfig) {
    const doc = parseDocument(text);
    if (!(doc.get("cameras") instanceof YAMLMap)) doc.set("cameras", doc.createNode({}));
    const cameras = doc.get("cameras") as YAMLMap;
    // `cameras: {}` in the example config: written out as an indented block once it has cameras
    cameras.flow = false;
    const wanted = new Set<string>();
    const pre = Math.min(config.site.preEventSeconds, MAX_PRE_CAPTURE);
    const post = Math.min(config.site.postEventSeconds, MAX_POST_CAPTURE);

    for (const camera of config.cameras) {
        const name = streamName(camera.id);
        const detectName = camera.detectStreamUrl ? streamName(camera.id, true) : name;
        const probed = await resolution(detectName, camera.detectStreamUrl ?? camera.streamUrl);
        if (!probed) {
            // keep it as it was until its stream comes through
            if (cameras.has(name)) wanted.add(name);
            continue;
        }
        wanted.add(name);
        const size = detectSize(probed);
        const inputs = camera.detectStreamUrl
            ? [
                  { path: `${env.MEDIAMTX_RTSP_URL}/${name}`, roles: ["record"] },
                  { path: `${env.MEDIAMTX_RTSP_URL}/${detectName}`, roles: ["detect"] },
              ]
            : [{ path: `${env.MEDIAMTX_RTSP_URL}/${name}`, roles: ["detect", "record"] }];
        setIn(doc, ["cameras", name, "ffmpeg", "inputs"], inputs);
        // Frigate leaves detection off unless it's turned on: without it there are no alerts
        setIn(doc, ["cameras", name, "detect", "enabled"], true);
        setIn(doc, ["cameras", name, "detect", "width"], size.width);
        setIn(doc, ["cameras", name, "detect", "height"], size.height);
        setIn(doc, ["cameras", name, "record", "alerts", "pre_capture"], pre);
        setIn(doc, ["cameras", name, "record", "alerts", "post_capture"], post);
    }
    for (const item of [...cameras.items]) {
        const key = String((item.key as { value?: unknown })?.value ?? item.key);
        if (MANAGED.test(key) && !wanted.has(key)) cameras.delete(key);
    }
    return doc.toString();
}

/**
 * Writes the site's cameras into Frigate's config, if that changes it, and restarts Frigate with it: through its API,
 * which checks the config first; straight into the file when Frigate isn't up (it reads it when it starts).
 */
export async function syncFrigate(config: AgentConfig) {
    const current = await readFile(env.FRIGATE_CONFIG_FILE, "utf8");
    const next = await withCameras(current, config);
    if (next === current) return;

    try {
        const response = await api("/api/config/save?save_option=restart", {
            method: "POST",
            headers: { "Content-Type": "text/plain" },
            body: next,
            timeout: 30_000,
        });
        if (response.ok) {
            console.log("[frigate] cameras updated; Frigate is restarting");
            return;
        }
        // a config Frigate refuses is reported, not forced on it
        throw new Error(`Frigate refused the config: ${response.status} ${await response.text()}`);
    } catch (error) {
        if (error instanceof Error && error.message.startsWith("Frigate refused")) throw error;
        await writeFile(env.FRIGATE_CONFIG_FILE, next);
        console.log("[frigate] Frigate isn't answering; cameras written to its config file for when it starts");
    }
}

/** The detection's snapshot, with its box drawn; null while Frigate hasn't made it yet. */
export async function snapshot(eventId: string) {
    const response = await api(`/api/events/${encodeURIComponent(eventId)}/snapshot.jpg?bbox=1`);
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`Frigate's snapshot ${eventId}: ${response.status}`);
    return response.arrayBuffer();
}

/**
 * The camera's recording from `start` to `end` (seconds since the epoch), as an mp4: the response, to upload as it
 * comes. Null when Frigate has none for that time (yet).
 */
export async function clip(camera: string, start: number, end: number) {
    const response = await api(`/api/${camera}/start/${Math.floor(start)}/end/${Math.ceil(end)}/clip.mp4`, { timeout: 300_000 });
    if (response.status === 404) return null;
    if (!response.ok || !response.body) throw new Error(`Frigate's clip of ${camera}: ${response.status}`);
    const length = response.headers.get("content-length");
    return { body: response.body, length: length ? Number(length) : undefined };
}

/** Deletes the detections (their snapshots) from Frigate once uploaded; the recordings go with Frigate's retention. */
export async function forget(eventIds: string[]) {
    if (!eventIds.length) return;
    const response = await api("/api/events/", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event_ids: eventIds }),
    });
    if (!response.ok) console.error(`[frigate] couldn't delete detections ${eventIds.join(", ")}: ${response.status}`);
}
