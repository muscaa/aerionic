/**
 * Changes to a site's setup, passed on to its agent through Postgres: the code that changes a site's cameras, clip
 * timings or agent calls `announceSiteChange`, a NOTIFY on channel "site_agent" with the site's id. One connection per
 * server process LISTENs, and passes each notice on to whoever subscribed to that site: the agents' open event streams.
 *
 * Only those calls announce anything: a change made another way (by hand in the database, drizzle studio) reaches the
 * agent the next time its stream reconnects, when it fetches its config anyway.
 */
import { EventEmitter } from "node:events";
import { sql } from "drizzle-orm";
import pg from "pg";
import { db } from "@server/db";
import { envServer } from "@server/env";

const CHANNEL = "site_agent";
const RECONNECT_AFTER = 5_000;

interface Listener {
    events: EventEmitter;
    client?: pg.Client;
}

const g = globalThis as typeof globalThis & { __aerionicSiteAgentListener?: Listener };

function listener(): Listener {
    if (g.__aerionicSiteAgentListener) return g.__aerionicSiteAgentListener;
    const state: Listener = { events: new EventEmitter() };
    // one listener per connected agent
    state.events.setMaxListeners(0);
    g.__aerionicSiteAgentListener = state;
    void connect(state);
    return state;
}

async function connect(state: Listener) {
    const client = new pg.Client({ connectionString: envServer.DATABASE_URL });
    const retry = () => {
        if (state.client !== client) return;
        state.client = undefined;
        client.end().catch(() => {});
        setTimeout(() => void connect(state), RECONNECT_AFTER).unref();
    };
    state.client = client;
    client.on("error", (error) => {
        console.error("[agents] lost the database's notifications, reconnecting:", error.message);
        retry();
    });
    client.on("end", retry);
    client.on("notification", (message) => {
        if (message.channel === CHANNEL && message.payload) state.events.emit(message.payload);
    });
    try {
        await client.connect();
        await client.query(`LISTEN ${CHANNEL}`);
        // anything missed while disconnected: every agent fetches its config again
        state.events.emit("*");
    } catch (error) {
        console.error("[agents] couldn't listen for the database's notifications:", error);
        retry();
    }
}

/** Calls `onChange` whenever the site's setup changes (or might have), until the returned function is called. */
export function onSiteChange(siteId: string, onChange: () => void) {
    const { events } = listener();
    events.on(siteId, onChange);
    events.on("*", onChange);
    return () => {
        events.off(siteId, onChange);
        events.off("*", onChange);
    };
}

/**
 * Tells the site's agent its setup changed, so it fetches its config again. Never fails the change it follows: the
 * change is already saved, and the agent catches up when it reconnects.
 */
export async function announceSiteChange(siteId: string) {
    try {
        await db.execute(sql`select pg_notify(${CHANNEL}, ${siteId})`);
    } catch (error) {
        console.error(`[agents] couldn't tell site ${siteId}'s agent about a change:`, error);
    }
}
