/**
 * Sites, from the database: reading them in the shape the portal shows (`Property`), and the writes behind the
 * admin's site forms. Callers check permissions; nothing here does.
 */
import { and, asc, eq, inArray, max } from "drizzle-orm";

import { db } from "@server/db";
import { camera, site, siteOwner, user } from "@server/db/schema";
import { agentReports, type AgentReport } from "@server/agents";
import { announceSiteChange } from "@server/agents/notify";
import { hash } from "@shared/random";
import {
    PROPERTY_KINDS,
    RECORDING_COVERAGE,
    REQUEST_DELIVERY,
    RESPONSE_MODES,
    SITE_STATUSES,
    type Camera,
    type CameraState,
    type CameraStreams,
    type Property,
    type SiteFormValues,
    type SiteOwner,
    type SiteSettings,
    type SiteStatus,
} from "@type/command";

type SiteRow = typeof site.$inferSelect;

/** S-1001 */
export function siteCode(number: number) {
    return `S-${number}`;
}

/** A stored value as one of `options`, or `fallback` if it isn't one (a value retired since it was written). */
function oneOf<const T extends readonly string[]>(options: T, value: string, fallback: T[number]): T[number] {
    return options.includes(value) ? value : fallback;
}

const asKind = (value: string) => oneOf(PROPERTY_KINDS, value, PROPERTY_KINDS[0]);
const asStatus = (value: string) => oneOf(SITE_STATUSES, value, "paused");

/** CAM-1: a camera's label, numbered per site. */
export function cameraCode(number: number) {
    return `CAM-${number}`;
}

/** What the recording and connection rows say, from how many cameras are coming through. */
function connectionSummary(cameras: Camera[]) {
    if (!cameras.length) return { recording: "No cameras connected", connection: "Not connected" };
    if (cameras.every((c) => c.state === "Unknown")) return { recording: "Not known", connection: "Site server not reporting" };
    const online = cameras.filter((c) => c.state === "Online").length;
    return {
        recording: `${online} of ${cameras.length} cameras streaming`,
        connection: online === cameras.length ? "Online" : online ? "Some cameras offline" : "Offline",
    };
}

function toProperty(row: SiteRow, owners: SiteOwner[], cameras: Camera[]): Property {
    return {
        id: row.id,
        code: siteCode(row.number),
        name: row.name,
        kind: asKind(row.kind),
        address: [row.address, row.postcode].filter(Boolean).join(" "),
        region: row.region,
        status: asStatus(row.status),
        company: row.company,
        owners,
        seed: hash(row.id),
        road: "",
        cameras,
        retentionDays: row.retentionDays,
        customerSince: String(row.createdAt.getFullYear()),
        updatedAt: row.updatedAt.getTime(),
        supervision: row.supervision,
        aerialPartner: row.aerialPartner,
        ...connectionSummary(cameras),
        settings: {
            coverage: oneOf(RECORDING_COVERAGE, row.coverage, "incident"),
            preEventSeconds: row.preEventSeconds,
            postEventSeconds: row.postEventSeconds,
            responseMode: oneOf(RESPONSE_MODES, row.responseMode, "test"),
            flightOpsContact: row.flightOpsContact,
            delivery: oneOf(REQUEST_DELIVERY, row.delivery, "email-link"),
        },
    };
}

/** The owners of each site, by site id. */
async function ownersOf(siteIds: string[]) {
    const byId = new Map<string, SiteOwner[]>(siteIds.map((id) => [id, []]));
    if (!siteIds.length) return byId;

    const rows = await db
        .select({ siteId: siteOwner.siteId, id: user.id, name: user.name, email: user.email })
        .from(siteOwner)
        .innerJoin(user, eq(user.id, siteOwner.userId))
        .where(inArray(siteOwner.siteId, siteIds))
        .orderBy(asc(user.name));
    for (const { siteId, ...owner } of rows) byId.get(siteId)?.push(owner);
    return byId;
}

/**
 * A camera's state, as its site's agent last reported it; not known while the agent isn't calling in, or before it has
 * set the camera up.
 */
function cameraState(report: AgentReport | undefined, cameraId: string): CameraState {
    if (!report?.status.online || !(cameraId in report.cameras)) return "Unknown";
    return report.cameras[cameraId] ? "Online" : "Offline";
}

/** The cameras of each site, in the order they were added, with whether their streams are coming through. */
async function camerasOf(siteIds: string[]) {
    const byId = new Map<string, Camera[]>(siteIds.map((id) => [id, []]));
    if (!siteIds.length) return byId;

    const [rows, reports] = await Promise.all([
        db.select().from(camera).where(inArray(camera.siteId, siteIds)).orderBy(asc(camera.number)),
        agentReports(siteIds),
    ]);
    for (const row of rows) {
        byId.get(row.siteId)?.push({
            id: row.id,
            code: cameraCode(row.number),
            zone: row.zone,
            model: row.model,
            state: cameraState(reports.get(row.siteId), row.id),
        });
    }
    return byId;
}

async function withOwners(rows: SiteRow[]) {
    const ids = rows.map((row) => row.id);
    const [owners, cameras] = await Promise.all([ownersOf(ids), camerasOf(ids)]);
    return rows.map((row) => toProperty(row, owners.get(row.id) ?? [], cameras.get(row.id) ?? []));
}

/** Every site, oldest first, so S-1001 leads. */
export async function listSites(): Promise<Property[]> {
    return withOwners(await db.select().from(site).orderBy(asc(site.number)));
}

/** One site by its database id, for work done outside a signed-in request (alarms); undefined if it's gone. */
export async function getSiteById(id: string): Promise<Property | undefined> {
    if (!isSiteId(id)) return undefined;
    const [found] = await withOwners(await db.select().from(site).where(eq(site.id, id)).limit(1));
    return found;
}

/** The sites a user owns, oldest first. */
export async function listSitesOwnedBy(userId: string): Promise<Property[]> {
    const rows = await db
        .select({ site })
        .from(siteOwner)
        .innerJoin(site, eq(site.id, siteOwner.siteId))
        .where(eq(siteOwner.userId, userId))
        .orderBy(asc(site.number));
    return withOwners(rows.map((row) => row.site));
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Whether a string could be a site id; anything else would make Postgres reject the query. */
export function isSiteId(value: string) {
    return UUID.test(value);
}

/** The stored values, for the site form; undefined for an id that isn't a site. */
export async function getSiteFormValues(id: string): Promise<SiteFormValues | undefined> {
    if (!isSiteId(id)) return undefined;
    const [row] = await db.select().from(site).where(eq(site.id, id)).limit(1);
    if (!row) return undefined;
    return {
        name: row.name,
        kind: asKind(row.kind),
        company: row.company ?? "",
        address: row.address,
        postcode: row.postcode ?? "",
        region: row.region ?? "",
    };
}

/** Empty optional fields are stored as null. */
function columns(values: SiteFormValues) {
    return {
        name: values.name,
        kind: values.kind,
        company: values.company || null,
        address: values.address,
        postcode: values.postcode || null,
        region: values.region || null,
    };
}

/** Adds a site and its owners in one go; returns the new site's id. */
export async function insertSite(values: SiteFormValues, ownerIds: string[], createdBy: string) {
    return db.transaction(async (tx) => {
        const [created] = await tx
            .insert(site)
            .values({ ...columns(values), createdBy })
            .returning({ id: site.id, number: site.number });
        if (ownerIds.length) {
            await tx.insert(siteOwner).values(ownerIds.map((userId) => ({ siteId: created.id, userId })));
        }
        return created;
    });
}

export async function updateSite(id: string, values: SiteFormValues) {
    const updated = await db.update(site).set(columns(values)).where(eq(site.id, id)).returning({ id: site.id });
    return updated.length > 0;
}

/** What the site settings page saves. Supervision and aerial partner are free text, empty meaning not set. */
export interface SiteOperations extends SiteSettings {
    supervision: string;
    aerialPartner: string;
    retentionDays: number | null;
}

/** Saves a site's settings, and its status when one is given (only admins change it; callers check). */
export async function updateSiteSettings(id: string, values: SiteOperations, status?: SiteStatus) {
    const updated = await db
        .update(site)
        .set({
            supervision: values.supervision || null,
            aerialPartner: values.aerialPartner || null,
            retentionDays: values.retentionDays,
            coverage: values.coverage,
            preEventSeconds: values.preEventSeconds,
            postEventSeconds: values.postEventSeconds,
            responseMode: values.responseMode,
            flightOpsContact: values.flightOpsContact || null,
            delivery: values.delivery,
            ...(status && { status }),
        })
        .where(eq(site.id, id))
        .returning({ id: site.id });
    // its agent uses the clip timings
    if (updated.length > 0) await announceSiteChange(id);
    return updated.length > 0;
}

/** Deletes the site; its owner links go with it, the owners' accounts stay. */
export async function deleteSite(id: string) {
    const deleted = await db.delete(site).where(eq(site.id, id)).returning({ id: site.id });
    return deleted.length > 0;
}

export async function addSiteOwner(siteId: string, userId: string) {
    await db.insert(siteOwner).values({ siteId, userId }).onConflictDoNothing();
}

export async function removeSiteOwner(siteId: string, userId: string) {
    await db.delete(siteOwner).where(and(eq(siteOwner.siteId, siteId), eq(siteOwner.userId, userId)));
}

/** A camera's stored row: its site and stream address included, for server-side use only. */
export async function getCameraRow(id: string) {
    if (!isSiteId(id)) return undefined;
    const [row] = await db.select().from(camera).where(eq(camera.id, id)).limit(1);
    return row;
}

/**
 * Each camera's stream addresses, by camera id, for editing on the site settings page. Only for operators and admins:
 * addresses usually carry the camera's password, so the pages owners see never get them.
 */
export async function listCameraStreamUrls(siteId: string): Promise<Record<string, CameraStreams>> {
    const rows = await db
        .select({ id: camera.id, streamUrl: camera.streamUrl, detectStreamUrl: camera.detectStreamUrl })
        .from(camera)
        .where(eq(camera.siteId, siteId));
    return Object.fromEntries(rows.map(({ id, ...streams }) => [id, streams]));
}

/** Adds a camera, numbered after the site's last one; returns the new row. */
type CameraValues = { zone: string; model: string } & CameraStreams;

export async function insertCamera(siteId: string, values: CameraValues) {
    const created = await db.transaction(async (tx) => {
        const [{ last }] = await tx.select({ last: max(camera.number) }).from(camera).where(eq(camera.siteId, siteId));
        const [created] = await tx
            .insert(camera)
            .values({
                siteId,
                number: (last ?? 0) + 1,
                zone: values.zone,
                model: values.model || null,
                streamUrl: values.streamUrl,
                detectStreamUrl: values.detectStreamUrl,
            })
            .returning();
        return created;
    });
    await announceSiteChange(siteId);
    return created;
}

/** Changes a camera; returns the updated row. */
export async function updateCamera(id: string, values: CameraValues) {
    const [updated] = await db
        .update(camera)
        .set({ zone: values.zone, model: values.model || null, streamUrl: values.streamUrl, detectStreamUrl: values.detectStreamUrl })
        .where(eq(camera.id, id))
        .returning();
    if (updated) await announceSiteChange(updated.siteId);
    return updated;
}

export async function deleteCamera(id: string) {
    const [deleted] = await db.delete(camera).where(eq(camera.id, id)).returning({ siteId: camera.siteId });
    if (deleted) await announceSiteChange(deleted.siteId);
    return deleted !== undefined;
}
