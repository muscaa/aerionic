import { z } from "zod";

/**
 * The agent's settings, from its environment (docker/site/agent.env). Only the first two have to be set: the rest
 * default to the site server's other services on the same machine (docker/site/compose.yml, host networking).
 */
/** An empty `KEY=` counts as not set, so the default applies. */
const unset = (value: unknown) => (value === "" ? undefined : value);

const schema = z.object({
    /** the app, e.g. https://aerionic.com */
    AERIONIC_URL: z.url().transform((url) => url.replace(/\/+$/, "")),
    /** the site server's key, from the site's settings page in Aerionic (Site server → Connect) */
    AERIONIC_AGENT_KEY: z.string().startsWith("aer_site_"),
    /** MediaMTX's control API, which the agent sets the cameras up through */
    MEDIAMTX_API_URL: z.url().default("http://127.0.0.1:9997").transform((url) => url.replace(/\/+$/, "")),
    /** where Frigate reads the cameras' streams from: MediaMTX's RTSP server */
    MEDIAMTX_RTSP_URL: z.url().default("rtsp://127.0.0.1:8554").transform((url) => url.replace(/\/+$/, "")),
    /** Frigate's internal API (no login): snapshots, clips, saving its config */
    FRIGATE_API_URL: z.url().default("http://127.0.0.1:5000").transform((url) => url.replace(/\/+$/, "")),
    /** Frigate's config file, mounted from its config folder: the agent writes the cameras into it */
    FRIGATE_CONFIG_FILE: z.string().default("/frigate/config.yml"),
    /** the MQTT broker Frigate announces its alerts on */
    MQTT_URL: z.url().default("mqtt://127.0.0.1:1883"),
    /** Frigate's `mqtt.topic_prefix` */
    FRIGATE_TOPIC_PREFIX: z.string().default("frigate"),
    /** where the agent keeps its state (last config, queued work) across restarts */
    DATA_DIR: z.string().default("/data"),
});

const parsed = schema.safeParse(Object.fromEntries(Object.entries(process.env).map(([key, value]) => [key, unset(value)])));
if (!parsed.success) {
    console.error("Invalid environment variables:", z.flattenError(parsed.error).fieldErrors);
    process.exit(1);
}

export const env = parsed.data;

/** The image's build, a commit sha (agent/Dockerfile); "dev" when run from the repository. */
export const VERSION = process.env.AGENT_VERSION || "dev";
