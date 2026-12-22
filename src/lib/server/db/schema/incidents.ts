import { relations } from "drizzle-orm";
import { bigint, boolean, index, integer, jsonb, pgTable, text, uuid } from "drizzle-orm/pg-core";
import { id, instant, timestamps } from "./columns";
import { camera, site } from "./sites";

/**
 * An incident, live or resolved: opened by hand from the console, or by an alarm from a site's detection service
 * (`source`, and its alarms in `incidentAlarm`). Type, classification and outcome hold values from `@type/command`, checked when written.
 */
export const incident = pgTable(
    "incident",
    {
        id: id(),
        /** shown as INC-0001, numbered in order across every site */
        number: integer("number").generatedAlwaysAsIdentity({ startWith: 1 }).notNull().unique(),
        siteId: uuid("site_id").notNull().references(() => site.id, { onDelete: "cascade" }),
        /** the camera it came from; null for the whole site, or once the camera is removed */
        cameraId: uuid("camera_id").references(() => camera.id, { onDelete: "set null" }),
        /** the camera's label and zone when it was opened, kept as they were if the camera changes or goes */
        cameraLabel: text("camera_label").notNull(),
        zone: text("zone").notNull(),
        type: text("type").notNull(),
        /** "manual" from the console, or the detection service that raised it, e.g. "frigate" */
        source: text("source").notNull().default("manual"),
        /** the id at its source of the alarm that opened it, so the same alarm never opens two incidents */
        externalId: text("external_id").unique(),
        test: boolean("test").notNull().default(false),
        description: text("description").notNull(),
        reportedBy: text("reported_by").notNull(),
        assignedTo: text("assigned_to").notNull(),
        classification: text("classification"),
        classifiedAt: instant("classified_at"),
        droneUnit: text("drone_unit").notNull(),
        droneRequestedAt: instant("drone_requested_at"),
        /** response requests made, in order: `{ kind, at }` with `at` in ms */
        requests: jsonb("requests").$type<{ kind: string; at: number }[]>().notNull().default([]),
        openedAt: instant("opened_at").notNull(),
        /** set when it's resolved; null while it's live */
        resolvedAt: instant("resolved_at"),
        outcome: text("outcome"),
        policeRef: text("police_ref"),
        ...timestamps(),
    },
    (table) => [
        index("incident_site_id_idx").on(table.siteId),
        index("incident_resolved_at_idx").on(table.resolvedAt),
    ],
);

/** An incident's timeline: what happened, in order. */
export const incidentEvent = pgTable(
    "incident_event",
    {
        id: id(),
        incidentId: uuid("incident_id").notNull().references(() => incident.id, { onDelete: "cascade" }),
        kind: text("kind").notNull(),
        at: instant("at").notNull(),
        title: text("title").notNull(),
        detail: text("detail").notNull(),
    },
    (table) => [index("incident_event_incident_id_idx").on(table.incidentId)],
);

/**
 * Every alarm that opened or added to an incident, by its id at the source (e.g. `frigate:<review id>`): an alarm
 * sent twice (the agent retrying) changes nothing the second time, and its evidence finds its incident.
 */
export const incidentAlarm = pgTable(
    "incident_alarm",
    {
        externalId: text("external_id").primaryKey(),
        incidentId: uuid("incident_id").notNull().references(() => incident.id, { onDelete: "cascade" }),
        createdAt: instant("created_at").defaultNow().notNull(),
    },
    (table) => [index("incident_alarm_incident_id_idx").on(table.incidentId)],
);

/**
 * A file kept for an incident: the detection's snapshot, or a clip around it. The file is in object storage (R2,
 * `@server/storage`) under `key`, uploaded there by the site's agent; nothing is kept on the app's server or the
 * site's. `uploadedAt` is null until the agent says the upload finished.
 */
export const evidence = pgTable(
    "evidence",
    {
        id: id(),
        incidentId: uuid("incident_id").notNull().references(() => incident.id, { onDelete: "cascade" }),
        cameraId: uuid("camera_id").references(() => camera.id, { onDelete: "set null" }),
        /** "snapshot" or "clip" */
        kind: text("kind").notNull(),
        key: text("key").notNull().unique(),
        contentType: text("content_type").notNull(),
        /** bytes, once uploaded */
        size: bigint("size", { mode: "number" }),
        /** when what it shows happened: the snapshot's moment, or the clip's start */
        capturedAt: instant("captured_at").notNull(),
        uploadedAt: instant("uploaded_at"),
        createdAt: instant("created_at").defaultNow().notNull(),
    },
    (table) => [index("evidence_incident_id_idx").on(table.incidentId)],
);

export const incidentRelations = relations(incident, ({ one, many }) => ({
    site: one(site, { fields: [incident.siteId], references: [site.id] }),
    camera: one(camera, { fields: [incident.cameraId], references: [camera.id] }),
    events: many(incidentEvent),
    evidence: many(evidence),
}));

export const evidenceRelations = relations(evidence, ({ one }) => ({
    incident: one(incident, { fields: [evidence.incidentId], references: [incident.id] }),
}));

export const incidentEventRelations = relations(incidentEvent, ({ one }) => ({
    incident: one(incident, { fields: [incidentEvent.incidentId], references: [incident.id] }),
}));
