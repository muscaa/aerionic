import { relations } from "drizzle-orm";
import { index, integer, pgTable, primaryKey, text, uuid } from "drizzle-orm/pg-core";
import { user } from "./auth";
import { id, instant, timestamps } from "./columns";

/**
 * A property Aerionic protects. Kind and status hold values from `PROPERTY_KINDS` and `SITE_STATUSES`
 * (`@type/command`), checked when written. Cameras, drones and site settings get their own tables as they're built.
 */
export const site = pgTable("site", {
    id: id(),
    /** shown as S-1001: a short reference for calls and emails, numbered in order */
    number: integer("number").generatedAlwaysAsIdentity({ startWith: 1001 }).notNull().unique(),
    name: text("name").notNull(),
    kind: text("kind").notNull(),
    /** the company that owns the property, as it should appear on reports */
    company: text("company"),
    address: text("address").notNull(),
    postcode: text("postcode"),
    region: text("region"),
    /** new sites start paused: nothing is watched until the site is commissioned */
    status: text("status").notNull().default("paused"),
    /** who watches it, e.g. "24/7 remote monitoring"; set once the site is commissioned */
    supervision: text("supervision"),
    /** who flies when a drone is requested */
    aerialPartner: text("aerial_partner"),
    /** how long footage is kept */
    retentionDays: integer("retention_days"),
    // evidence and response settings, edited on the site settings page; values from `@type/command`
    coverage: text("coverage").notNull().default("incident"),
    preEventSeconds: integer("pre_event_seconds").notNull().default(10),
    postEventSeconds: integer("post_event_seconds").notNull().default(10),
    /** test sends requests to the test contact only; live to the flight operations partner */
    responseMode: text("response_mode").notNull().default("test"),
    flightOpsContact: text("flight_ops_contact"),
    delivery: text("delivery").notNull().default("email-link"),
    createdBy: text("created_by").references(() => user.id, { onDelete: "set null" }),
    ...timestamps(),
});

/** Who can see a site in the owner portal. Operators and admins see every site without a row here. */
export const siteOwner = pgTable(
    "site_owner",
    {
        siteId: uuid("site_id").notNull().references(() => site.id, { onDelete: "cascade" }),
        userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
        createdAt: instant("created_at").defaultNow().notNull(),
    },
    (table) => [
        primaryKey({ columns: [table.siteId, table.userId] }),
        index("site_owner_user_id_idx").on(table.userId),
    ],
);

export const siteRelations = relations(site, ({ many }) => ({
    owners: many(siteOwner),
}));

export const siteOwnerRelations = relations(siteOwner, ({ one }) => ({
    site: one(site, { fields: [siteOwner.siteId], references: [site.id] }),
    user: one(user, { fields: [siteOwner.userId], references: [user.id] }),
}));
