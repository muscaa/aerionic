/**
 * Talking to the app: the only connections the agent makes leave the site, so nothing at the site has to be reachable
 * from outside. Every call carries the site server's key.
 */
import { EventSource } from "eventsource";
import { z } from "zod";
import {
    AGENT_KEY_HEADER,
    agentConfig,
    alarmReply,
    evidenceReply,
    heartbeatReply,
    type Alarm,
    type EvidenceRequest,
    type Heartbeat,
} from "@shared/agent";
import { env } from "./env";

const TIMEOUT = 30_000;

/** An answer from the app that retrying won't change (4xx other than timeouts and rate limits). */
export class Refused extends Error {}

function withKey(headers?: HeadersInit) {
    const all = new Headers(headers);
    all.set(AGENT_KEY_HEADER, env.AERIONIC_AGENT_KEY);
    return all;
}

async function call<T extends z.ZodType>(path: string, schema: T, init: RequestInit = {}): Promise<z.infer<T>> {
    const response = await fetch(`${env.AERIONIC_URL}${path}`, {
        ...init,
        headers: withKey({ "Content-Type": "application/json", ...init.headers }),
        signal: AbortSignal.timeout(TIMEOUT),
    });
    if (!response.ok) {
        const message = `${init.method ?? "GET"} ${path}: ${response.status} ${await response.text().catch(() => "")}`;
        const retryable = response.status >= 500 || response.status === 408 || response.status === 429;
        throw retryable ? new Error(message) : new Refused(message);
    }
    return schema.parse(await response.json());
}

const done = z.object({ ok: z.boolean() });

const post = (body: unknown): RequestInit => ({ method: "POST", body: JSON.stringify(body) });

export const cloud = {
    config: () => call("/api/agent/config", agentConfig),
    heartbeat: (report: Heartbeat) => call("/api/agent/heartbeat", heartbeatReply, post(report)),
    alarm: (alarm: Alarm) => call("/api/agent/alarms", alarmReply, post(alarm)),
    evidence: (request: EvidenceRequest) => call("/api/agent/evidence", evidenceReply, post(request)),
    uploaded: (id: string) => call(`/api/agent/evidence/${id}`, done, { method: "POST" }),
};

/** PUTs a file straight to storage, with the signed URL the app gave. */
export async function upload(url: string, contentType: string, body: ArrayBuffer | ReadableStream<Uint8Array>, length?: number) {
    const headers: Record<string, string> = { "Content-Type": contentType };
    if (length !== undefined) headers["Content-Length"] = String(length);
    const response = await fetch(url, { method: "PUT", headers, body, duplex: "half" } as RequestInit);
    if (!response.ok) throw new Error(`Upload failed: ${response.status} ${await response.text().catch(() => "")}`);
}

/**
 * The app's event stream: calls `onConfig` when it connects and whenever the site's setup changes. Reconnects by
 * itself when the line drops; started over after a while if the app refused it (a key just replaced, say).
 */
export function listen(onConfig: () => void) {
    const connect = () => {
        const source = new EventSource(`${env.AERIONIC_URL}/api/agent/events`, {
            fetch: (input, init) => fetch(input, { ...init, headers: withKey(init?.headers) }),
        });
        source.addEventListener("config", onConfig);
        source.addEventListener("open", () => console.log("[cloud] connected to", env.AERIONIC_URL));
        source.addEventListener("error", (event) => {
            if (source.readyState === EventSource.CLOSED) {
                console.error(`[cloud] the app closed the event stream (${event.code ?? event.message ?? "?"}); trying again in a minute`);
                setTimeout(connect, 60_000);
            }
        });
    };
    connect();
}
