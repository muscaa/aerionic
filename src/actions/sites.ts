"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { zfd } from "zod-form-data";

import { requireSession } from "@server/auth/session";
import { getViewer } from "@server/command";
import { inviteOwners, resolveOwners } from "@server/command/owners";
import * as sites from "@server/command/sites";
import { can, type Permissions } from "@shared/auth";
import { redirect } from "@shared/routing";
import { PROPERTY_KINDS, type SiteFormValues } from "@type/command";

/** Every portal page lists sites somewhere, so refresh the whole tree. */
function refresh() {
    revalidatePath("/command", "layout");
}

/** Whether the signed-in user's role allows `permissions`; signed-out callers are sent to the login page. */
async function adminFor(permissions: Permissions) {
    const viewer = await getViewer();
    return can(viewer, permissions);
}

const optional = (max: number) => zfd.text(z.string().trim().max(max).optional()).transform((value) => value ?? "");

const siteFields = {
    name: zfd.text(z.string("Give the site a name.").trim().max(120)),
    kind: zfd.text(z.enum(PROPERTY_KINDS, "Choose what kind of site it is.")),
    company: optional(120),
    address: zfd.text(z.string("Enter the site's address.").trim().max(200)),
    postcode: optional(12),
    region: optional(80),
};

/** One per line, or separated by commas or spaces. */
const ownerEmails = zfd
    .text(z.string().optional())
    .transform((value) => (value ?? "").split(/[\s,;]+/).filter(Boolean))
    .pipe(z.array(z.email("Check the owner emails: one isn't a valid address.")).max(20, "At most 20 owners at once."));

const createSchema = zfd.formData({ ...siteFields, owners: ownerEmails });
const updateSchema = zfd.formData({ ...siteFields, id: zfd.text(z.string()) });

type CreateErrors = ReturnType<typeof z.treeifyError<z.infer<typeof createSchema>>>["properties"];

export interface SiteFormState {
    /** field errors keyed by input name, from `treeifyError` */
    properties?: CreateErrors;
    /** what kept the form from being saved, for above the submit button */
    error?: string;
    /** an edit went through, so its dialog can close */
    saved?: boolean;
}

function values(data: SiteFormValues): SiteFormValues {
    return { name: data.name, kind: data.kind, company: data.company, address: data.address, postcode: data.postcode, region: data.region };
}

/**
 * Adds a site with its owners and goes to it. New owner emails get an owner account and an email to choose a
 * password, sent once the site is saved.
 */
export async function createSite(_: unknown, formData: FormData): Promise<SiteFormState> {
    const result = createSchema.safeParse(formData);
    if (!result.success) {
        return { properties: z.treeifyError(result.error).properties };
    }
    const viewer = await getViewer();
    if (!can(viewer, { property: ["create"] })) {
        return { error: "Your account can't add sites." };
    }

    const owners = await resolveOwners(result.data.owners);
    if (!owners.ok) {
        return { properties: { owners: { errors: [owners.error] } } };
    }

    const session = await requireSession("/command/sites");
    const created = await sites.insertSite(values(result.data), owners.ownerIds, session.user.id);
    const failed = await inviteOwners(owners.invited);
    if (failed.length) {
        console.error(`Site ${sites.siteCode(created.number)} saved, but these owners weren't emailed:`, failed);
    }

    refresh();
    return redirect(`/command/sites/${sites.siteCode(created.number)}`);
}

export async function updateSite(_: unknown, formData: FormData): Promise<SiteFormState> {
    const result = updateSchema.safeParse(formData);
    if (!result.success) {
        return { properties: z.treeifyError(result.error).properties };
    }
    if (!(await adminFor({ property: ["update"] }))) {
        return { error: "Your account can't change sites." };
    }
    if (!sites.isSiteId(result.data.id) || !(await sites.updateSite(result.data.id, values(result.data)))) {
        return { error: "This site doesn't exist any more." };
    }

    refresh();
    return { saved: true };
}

/** Deletes the site and leaves for the sites list. Its owners keep their accounts. */
export async function deleteSite(id: unknown) {
    const result = z.string().refine(sites.isSiteId).safeParse(id);
    if (!result.success || !(await adminFor({ property: ["delete"] }))) return;

    await sites.deleteSite(result.data);
    refresh();
    redirect("/command/sites");
}

const ownerSchema = zfd.formData({
    siteId: zfd.text(z.string()),
    email: zfd.text(z.email("Enter a valid email.")),
});

export interface OwnerFormState {
    properties?: ReturnType<typeof z.treeifyError<z.infer<typeof ownerSchema>>>["properties"];
    /** the address that was added, for the form to say so */
    added?: string;
    /** a new account that couldn't be emailed its password link */
    notEmailed?: boolean;
}

/** Gives an owner, new or existing, access to the site. */
export async function addSiteOwner(_: unknown, formData: FormData): Promise<OwnerFormState> {
    const result = ownerSchema.safeParse(formData);
    if (!result.success) {
        return { properties: z.treeifyError(result.error).properties };
    }
    if (!(await adminFor({ property: ["update"], user: ["create"] }))) {
        return { properties: { email: { errors: ["Your account can't change a site's owners."] } } };
    }
    if (!sites.isSiteId(result.data.siteId)) {
        return { properties: { email: { errors: ["This site doesn't exist any more."] } } };
    }

    const owners = await resolveOwners([result.data.email]);
    if (!owners.ok) {
        return { properties: { email: { errors: [owners.error] } } };
    }
    await sites.addSiteOwner(result.data.siteId, owners.ownerIds[0]);
    const failed = await inviteOwners(owners.invited);

    refresh();
    return { added: result.data.email, notEmailed: failed.length > 0 };
}

/** Takes the site away from an owner; their account stays. */
export async function removeSiteOwner(siteId: unknown, userId: unknown) {
    const result = z.object({ siteId: z.string().refine(sites.isSiteId), userId: z.string() }).safeParse({ siteId, userId });
    if (!result.success || !(await adminFor({ property: ["update"] }))) return;

    await sites.removeSiteOwner(result.data.siteId, result.data.userId);
    refresh();
}
