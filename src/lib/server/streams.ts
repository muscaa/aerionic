/**
 * Live camera view, through the site server's MediaMTX (https://github.com/bluenviron/mediamtx), which turns each
 * camera's RTSP stream into WebRTC for browsers. The site's agent (aerionic-agent) sets its cameras up, as `cam-<camera id>`;
 * the app only says where browsers find the player.
 *
 * For now it's one address for every site, and anyone who can reach it and knows a camera's id (a random UUID) can
 * watch. TODO: each site's server behind its own tunnel, checking a short-lived token the app issues (MediaMTX's JWT
 * authentication) before it plays a stream.
 *
 * Without MEDIAMTX_WEBRTC_URL there's no live view.
 */
import { envServer } from "@server/env";
import { streamName } from "@shared/agent";

export function streamingConfigured() {
    return Boolean(envServer.MEDIAMTX_WEBRTC_URL);
}

/** The page browsers load, in an iframe, to watch the camera over WebRTC. */
export function playerUrl(cameraId: string) {
    const base = envServer.MEDIAMTX_WEBRTC_URL;
    if (!base) throw new Error("MediaMTX isn't configured");
    return `${base}/${streamName(cameraId)}/?controls=true&muted=true&autoplay=true&playsInline=true`;
}
