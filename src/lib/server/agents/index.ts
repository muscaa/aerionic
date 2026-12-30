/**
 * Site servers and their agents (the aerionic-agent repository; `@shared/agent` is what they say to the app). An
 * admin connects a site server from the site's settings: that makes it an API key (Better Auth's API key plugin,
 * hashed; shown once), which the agent sends with every call. The agent keeps its site's streaming server and camera AI set up, and sends
 * alarms and evidence; the app never calls it.
 */
import { createHash } from "node:crypto";
import { asc, eq, inArray } from "drizzle-orm";

import { auth } from "@server/auth";
import { db } from "@server/db";
import { apikey, camera, site, siteAgent } from "@server/db/schema";
import { AGENT_KEY_HEADER, type AgentConfig, type Heartbeat } from "@shared/agent";
import { cameraCode, siteCode } from "@server/command/sites";
import { announceSiteChange } from "@server/agents/notify";
import type { SiteServerStatus } from "@type/command";

/** An agent that hasn't called in for this long counts as offline: it reports every minute. */
export const OFFLINE_AFTER = 3 * 60_000;

export type AgentStatus = SiteServerStatus;

/** The agent a request comes from, by the key it sends; null for anything else. */
export async function authenticateAgent(request: Request) {
    const key = request.headers.get(AGENT_KEY_HEADER);
    if (!key) return null;
    const result = await auth.api.verifyApiKey({ body: { key } });
    if (!result.valid || !result.key) return null;
    const [agent] = await db.select({ id: siteAgent.id, siteId: siteAgent.siteId }).from(siteAgent).where(eq(siteAgent.apiKeyId, result.key.id)).limit(1);
    return agent ?? null;
}

/** Whether the site still has this agent: a stream left open after it was disconnected closes. */
export async function agentExists(id: string) {
    const [row] = await db.select({ id: siteAgent.id }).from(siteAgent).where(eq(siteAgent.id, id)).limit(1);
    return row !== undefined;
}

/**
 * Connects a site server to the site, replacing the one it had (whose key stops working). Returns the new key: the
 * only time it's seen, since only its hash is kept.
 */
export async function connectAgent(siteId: string, userId: string) {
    const [target] = await db.select({ number: site.number }).from(site).where(eq(site.id, siteId)).limit(1);
    if (!target) throw new Error(`No site ${siteId}`);

    const created = await auth.api.createApiKey({
        body: { userId, name: `Site server ${siteCode(target.number)}`, metadata: { siteId } },
    });
    await db.transaction(async (tx) => {
        const [previous] = await tx.select({ apiKeyId: siteAgent.apiKeyId }).from(siteAgent).where(eq(siteAgent.siteId, siteId)).limit(1);
        // the key's row takes the agent's with it
        if (previous) await tx.delete(apikey).where(eq(apikey.id, previous.apiKeyId));
        await tx.insert(siteAgent).values({ siteId, apiKeyId: created.id, createdBy: userId });
    });
    // the replaced agent's open stream closes
    await announceSiteChange(siteId);
    return created.key;
}

/** Disconnects the site's server: its key stops working and its event stream closes. */
export async function disconnectAgent(siteId: string) {
    const [current] = await db.select({ apiKeyId: siteAgent.apiKeyId }).from(siteAgent).where(eq(siteAgent.siteId, siteId)).limit(1);
    if (!current) return;
    await db.delete(apikey).where(eq(apikey.id, current.apiKeyId));
    await announceSiteChange(siteId);
}

function statusOf(row: { lastSeenAt: Date | null; version: string | null } | undefined, now = Date.now()): AgentStatus {
    const lastSeenAt = row?.lastSeenAt?.getTime() ?? null;
    return {
        connected: row !== undefined,
        online: lastSeenAt !== null && now - lastSeenAt < OFFLINE_AFTER,
        lastSeenAt,
        version: row?.version ?? null,
    };
}

export async function getAgentStatus(siteId: string): Promise<AgentStatus> {
    const [row] = await db.select({ lastSeenAt: siteAgent.lastSeenAt, version: siteAgent.version }).from(siteAgent).where(eq(siteAgent.siteId, siteId)).limit(1);
    return statusOf(row);
}

export interface AgentReport {
    status: AgentStatus;
    /** whether each camera's stream is coming through, by camera id, as last reported */
    cameras: Record<string, boolean>;
}

/**
 * How each site's cameras are doing, by site id: whether its agent is calling in, and the camera states it last
 * reported. Cameras of a site without a working agent aren't known.
 */
export async function agentReports(siteIds: string[]) {
    const reports = new Map<string, AgentReport>();
    if (!siteIds.length) return reports;
    const rows = await db.select().from(siteAgent).where(inArray(siteAgent.siteId, siteIds));
    const now = Date.now();
    for (const row of rows) reports.set(row.siteId, { status: statusOf(row, now), cameras: row.cameraStates });
    return reports;
}

/** What the site's agent sets up: the site's cameras and clip settings. Null once the site is gone. */
export async function agentConfigFor(siteId: string): Promise<AgentConfig | null> {
    const [target] = await db.select().from(site).where(eq(site.id, siteId)).limit(1);
    if (!target) return null;
    const cameras = await db.select().from(camera).where(eq(camera.siteId, siteId)).orderBy(asc(camera.number));

    const config = {
        site: {
            id: target.id,
            code: siteCode(target.number),
            name: target.name,
            preEventSeconds: target.preEventSeconds,
            postEventSeconds: target.postEventSeconds,
        },
        cameras: cameras.map((row) => ({
            id: row.id,
            label: `${cameraCode(row.number)} · ${row.zone}`,
            streamUrl: row.streamUrl,
            detectStreamUrl: row.detectStreamUrl,
        })),
    };
    const revision = createHash("sha256").update(JSON.stringify(config)).digest("hex").slice(0, 16);
    return { ...config, revision };
}

/** Records the agent calling in, with its camera states (only the site's own cameras are kept). */
export async function recordHeartbeat(agent: { id: string; siteId: string }, report: Heartbeat) {
    const ids = new Set((await db.select({ id: camera.id }).from(camera).where(eq(camera.siteId, agent.siteId))).map((row) => row.id));
    const cameraStates = Object.fromEntries(Object.entries(report.cameras).filter(([id]) => ids.has(id)));
    await db.update(siteAgent).set({ lastSeenAt: new Date(), version: report.version, cameraStates }).where(eq(siteAgent.id, agent.id));
}
