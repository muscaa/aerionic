/**
 * Live camera streams, through MediaMTX (https://github.com/bluenviron/mediamtx). Browsers can't play RTSP, so MediaMTX
 * pulls each camera's RTSP stream and serves it to browsers over WebRTC. The app tells it which cameras exist through
 * its control API: one path per camera, `cam-<camera id>`, whose source is the camera's stream address.
 *
 * For now it's one MediaMTX for every site, and anyone who can reach its WebRTC port and knows a camera's id (a random
 * UUID) can watch it. TODO: a MediaMTX per site, behind a tunnel, checking a short-lived token the app issues
 * (MediaMTX's JWT authentication) before it plays a stream.
 *
 * Without MEDIAMTX_API_URL and MEDIAMTX_WEBRTC_URL nothing is asked, and cameras show as "Unknown".
 */
import { envServer } from "@server/env";

const TIMEOUT = 3_000;

/** The streaming server's settings, when it's set up. */
function server() {
    const { MEDIAMTX_API_URL: api, MEDIAMTX_WEBRTC_URL: webrtc } = envServer;
    return api && webrtc ? { api, webrtc } : null;
}

export function streamingConfigured() {
    return server() !== null;
}

function pathName(cameraId: string) {
    return `cam-${cameraId}`;
}

async function call(path: string, init?: RequestInit) {
    const config = server();
    if (!config) throw new Error("MediaMTX isn't configured");
    return fetch(`${config.api}${path}`, {
        ...init,
        headers: { "Content-Type": "application/json", ...init?.headers },
        signal: AbortSignal.timeout(TIMEOUT),
        cache: "no-store",
    });
}

/** Points the camera's path at its stream, creating the path if it's new. Throws when MediaMTX refuses it. */
export async function publishCamera(cameraId: string, streamUrl: string) {
    const response = await call(`/v3/config/paths/replace/${pathName(cameraId)}`, {
        method: "POST",
        // pulled all the time, not only while someone watches, so the camera's state is known
        body: JSON.stringify({ source: streamUrl, sourceOnDemand: false }),
    });
    if (!response.ok) {
        throw new Error(`MediaMTX didn't take camera ${cameraId}: ${response.status} ${await response.text()}`);
    }
}

/** Stops pulling the camera's stream. A path that's already gone is fine. */
export async function unpublishCamera(cameraId: string) {
    if (!server()) return;
    try {
        const response = await call(`/v3/config/paths/delete/${pathName(cameraId)}`, { method: "DELETE" });
        if (!response.ok && response.status !== 404) {
            console.error(`MediaMTX didn't remove camera ${cameraId}: ${response.status}`);
        }
    } catch (error) {
        console.error(`Couldn't reach MediaMTX to remove camera ${cameraId}:`, error);
    }
}

/**
 * Makes sure MediaMTX pulls the camera's current stream address: paths added through the API are lost when it
 * restarts. Leaves a path that's already right alone, so people watching it aren't cut off.
 */
export async function ensureCamera(cameraId: string, streamUrl: string) {
    const response = await call(`/v3/config/paths/get/${pathName(cameraId)}`);
    if (response.ok) {
        const conf = await response.json() as { source?: string };
        if (conf.source === streamUrl) return;
    }
    await publishCamera(cameraId, streamUrl);
}

export type StreamState = "online" | "offline" | "unknown";

/**
 * Whether each camera's stream is coming through, by camera id. Cameras MediaMTX doesn't know (it restarted, or it was
 * down when they were added) are published again on the way, and show offline until they connect.
 */
export async function streamStates(cameras: { id: string; streamUrl: string }[]): Promise<Map<string, StreamState>> {
    const states = new Map<string, StreamState>(cameras.map((c) => [c.id, "unknown"]));
    if (!cameras.length || !server()) return states;

    try {
        const response = await call("/v3/paths/list?itemsPerPage=1000");
        if (!response.ok) return states;
        const { items = [] } = await response.json() as { items?: { name: string; available?: boolean; ready?: boolean }[] };
        const paths = new Map(items.map((item) => [item.name, item.available ?? item.ready ?? false]));

        for (const camera of cameras) {
            const available = paths.get(pathName(camera.id));
            if (available === undefined) {
                states.set(camera.id, "offline");
                publishCamera(camera.id, camera.streamUrl).catch((error) => console.error(error));
            } else {
                states.set(camera.id, available ? "online" : "offline");
            }
        }
    } catch (error) {
        console.error("Couldn't ask MediaMTX for camera states:", error);
    }
    return states;
}

/** The page browsers load, in an iframe, to watch the camera over WebRTC. */
export function playerUrl(cameraId: string) {
    const config = server();
    if (!config) throw new Error("MediaMTX isn't configured");
    return `${config.webrtc}/${pathName(cameraId)}/?controls=true&muted=true&autoplay=true&playsInline=true`;
}
