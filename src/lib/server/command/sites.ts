/**
 * Sites, from the database: reading them in the shape the portal shows (`Property`), and the writes behind the
 * admin's site forms. Callers check permissions; nothing here does.
 */
import { and, asc, eq, inArray } from "drizzle-orm";

import { db } from "@server/db";
import { site, siteOwner, user } from "@server/db/schema";
import { hash } from "@shared/random";
import {
    PROPERTY_KINDS,
    RECORDING_COVERAGE,
    REQUEST_DELIVERY,
    RESPONSE_MODES,
    SITE_STATUSES,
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

function toProperty(row: SiteRow, owners: SiteOwner[]): Property {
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
        // TODO: cameras, recording and connection come from the site's devices once they have a table
        cameras: [],
        retentionDays: row.retentionDays,
        customerSince: String(row.createdAt.getFullYear()),
        updatedAt: row.updatedAt.getTime(),
        supervision: row.supervision,
        aerialPartner: row.aerialPartner,
        recording: "No cameras connected",
        connection: "Not connected",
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

async function withOwners(rows: SiteRow[]) {
    const owners = await ownersOf(rows.map((row) => row.id));
    return rows.map((row) => toProperty(row, owners.get(row.id) ?? []));
}

/** Every site, oldest first, so S-1001 leads. */
export async function listSites(): Promise<Property[]> {
    return withOwners(await db.select().from(site).orderBy(asc(site.number)));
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
