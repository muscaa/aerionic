import { relations } from "drizzle-orm";
import { jsonb, pgTable, text, uuid } from "drizzle-orm/pg-core";
import { apikey, user } from "./auth";
import { id, instant, timestamps } from "./columns";
import { site } from "./sites";

/**
 * A site server: the machine at a site running the streaming server, the camera AI and Aerionic's agent (the
 * aerionic-agent repository), which connects out to the app with its API key (Better Auth's API key plugin; the key's row goes with
 * it). One per site.
 */
export const siteAgent = pgTable("site_agent", {
    id: id(),
    siteId: uuid("site_id").notNull().unique().references(() => site.id, { onDelete: "cascade" }),
    apiKeyId: text("api_key_id").notNull().unique().references(() => apikey.id, { onDelete: "cascade" }),
    /** the agent's version, from its last report */
    version: text("version"),
    /** when it last called in; null until it first does */
    lastSeenAt: instant("last_seen_at"),
    /** whether each camera's stream is coming through, by camera id, as of lastSeenAt */
    cameraStates: jsonb("camera_states").$type<Record<string, boolean>>().notNull().default({}),
    createdBy: text("created_by").references(() => user.id, { onDelete: "set null" }),
    ...timestamps(),
});

export const siteAgentRelations = relations(siteAgent, ({ one }) => ({
    site: one(site, { fields: [siteAgent.siteId], references: [site.id] }),
}));
