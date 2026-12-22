/**
 * The site's MediaMTX, through its control API on this machine: one path per camera stream (`cam-<id>`, and
 * `cam-<id>-detect` for a separate detect stream), pulling it from the camera all the time. MediaMTX forgets paths
 * added this way when it restarts, so `syncStreams` runs every half minute; it's all on localhost.
 */
import { streamName, type AgentConfig } from "@shared/agent";
import { env } from "./env";

const TIMEOUT = 5_000;
const MANAGED = /^cam-[0-9a-f-]{36}(-detect)?$/;

async function api(path: string, init?: RequestInit) {
    return fetch(`${env.MEDIAMTX_API_URL}${path}`, {
        ...init,
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(TIMEOUT),
    });
}

/** The paths the config calls for, by name, with their sources. */
export function desiredStreams(config: AgentConfig) {
    const streams = new Map<string, string>();
    for (const camera of config.cameras) {
        streams.set(streamName(camera.id), camera.streamUrl);
        if (camera.detectStreamUrl) streams.set(streamName(camera.id, true), camera.detectStreamUrl);
    }
    return streams;
}

/** Sources set since the agent started: MediaMTX may hide passwords in the sources it lists, so they can't be compared. */
const applied = new Map<string, string>();

/** Adds missing paths, points changed ones at their new source, and removes cameras that are gone. */
export async function syncStreams(config: AgentConfig) {
    const response = await api("/v3/config/paths/list?itemsPerPage=1000");
    if (!response.ok) throw new Error(`MediaMTX listed its paths with ${response.status}`);
    const { items = [] } = (await response.json()) as { items?: { name: string; source?: string }[] };
    const existing = new Map(items.map((item) => [item.name, item.source]));
    const desired = desiredStreams(config);

    for (const [name, source] of desired) {
        const listed = existing.get(name);
        if (listed !== undefined && (listed === source || applied.get(name) === source)) continue;
        const replaced = await api(`/v3/config/paths/replace/${name}`, {
            method: "POST",
            // pulled all the time, not only while someone watches: Frigate watches it, and its state is reported
            body: JSON.stringify({ source, sourceOnDemand: false }),
        });
        if (!replaced.ok) {
            console.error(`[mediamtx] didn't take ${name}: ${replaced.status} ${await replaced.text()}`);
            continue;
        }
        applied.set(name, source);
        console.log(`[mediamtx] ${listed === undefined ? "added" : "updated"} ${name}`);
    }

    for (const name of existing.keys()) {
        if (!MANAGED.test(name) || desired.has(name)) continue;
        await api(`/v3/config/paths/delete/${name}`, { method: "DELETE" });
        applied.delete(name);
        console.log(`[mediamtx] removed ${name}`);
    }
}

/** Which paths have their stream coming through, by name. */
export async function readyStreams() {
    const response = await api("/v3/paths/list?itemsPerPage=1000");
    if (!response.ok) throw new Error(`MediaMTX listed its streams with ${response.status}`);
    const { items = [] } = (await response.json()) as { items?: { name: string; ready?: boolean; available?: boolean }[] };
    return new Map(items.map((item) => [item.name, item.available ?? item.ready ?? false]));
}
