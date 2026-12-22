/**
 * Aerionic's site agent: runs on a site's server next to MediaMTX, Frigate and their MQTT broker (docker/site), and
 * connects the site to the app, always calling out, never called:
 *
 * - keeps MediaMTX and Frigate set up with the site's cameras, from the app's config (fetched when the app's event
 *   stream says it changed, and kept on disk, so the site keeps working while the app can't be reached);
 * - sends Frigate's alerts to the app as alarms, and uploads each one's snapshot and clip straight to storage;
 * - reports every minute that it's alive and which camera streams are coming through.
 */
import { streamName } from "@shared/agent";
import { cloud, listen } from "./cloud";
import { env, VERSION } from "./env";
import { syncFrigate } from "./frigate";
import { startJobs } from "./jobs";
import { readyStreams, syncStreams } from "./mediamtx";
import { startReviews } from "./reviews";
import { save, state } from "./state";

const HEARTBEAT_EVERY = 60_000;
/** MediaMTX forgets its cameras when it restarts, and a new camera's stream may take a while to come up for Frigate */
const RECONCILE_EVERY = 30_000;

let applying: Promise<void> | undefined;

/** Sets the site's services up from the config the agent has: MediaMTX first, then Frigate, which reads from it. */
function apply() {
    applying ??= (async () => {
        const config = state.config;
        if (!config) return;
        try {
            await syncStreams(config);
        } catch (error) {
            console.error("[mediamtx]", error instanceof Error ? error.message : error);
        }
        try {
            await syncFrigate(config);
        } catch (error) {
            console.error("[frigate]", error instanceof Error ? error.message : error);
        }
    })().finally(() => {
        applying = undefined;
    });
    return applying;
}

/** Fetches the config from the app and applies it; keeps the one it has when the app can't be reached. */
async function refresh() {
    try {
        const config = await cloud.config();
        if (config.revision !== state.config?.revision) {
            console.log(`[config] ${config.site.code} ${config.site.name}: ${config.cameras.length} camera(s), revision ${config.revision}`);
            state.config = config;
            save();
        }
    } catch (error) {
        console.error("[config] couldn't fetch it, keeping the last one:", error instanceof Error ? error.message : error);
    }
    await apply();
}

async function heartbeat() {
    const cameras: Record<string, boolean> = {};
    try {
        const ready = await readyStreams();
        for (const camera of state.config?.cameras ?? []) cameras[camera.id] = ready.get(streamName(camera.id)) ?? false;
    } catch (error) {
        console.error("[mediamtx]", error instanceof Error ? error.message : error);
    }
    try {
        const reply = await cloud.heartbeat({ version: VERSION, revision: state.config?.revision ?? null, cameras });
        // a change the event stream missed
        if (reply.revision !== state.config?.revision) await refresh();
    } catch (error) {
        console.error("[cloud] heartbeat:", error instanceof Error ? error.message : error);
    }
}

console.log(`Aerionic site agent ${VERSION}, for ${env.AERIONIC_URL}`);
void apply();
listen(() => void refresh());
startReviews();
startJobs();
void heartbeat();
setInterval(() => void heartbeat(), HEARTBEAT_EVERY);
setInterval(() => void apply(), RECONCILE_EVERY);

for (const signal of ["SIGINT", "SIGTERM"] as const) {
    process.on(signal, () => {
        save();
        process.exit(0);
    });
}
