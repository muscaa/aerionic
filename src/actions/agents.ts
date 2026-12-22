"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { connectAgent, disconnectAgent } from "@server/agents";
import { requireSession } from "@server/auth/session";
import { getSite, getViewer } from "@server/command";
import { isSiteId } from "@server/command/sites";
import { can } from "@shared/auth";
import { envPublic } from "@shared/env";

export type ConnectResult = { key: string; url: string } | { error: string };

const siteId = z.string().refine(isSiteId);

/** The site, when the signed-in user may connect servers to it (admins: it's part of commissioning a site). */
async function commissionable(id: unknown) {
    const viewer = await getViewer();
    const parsed = siteId.safeParse(id);
    if (!parsed.success || !can(viewer, { property: ["commission"] })) return undefined;
    return getSite(viewer, parsed.data);
}

/**
 * Connects a site server: a new key for its agent, shown once, with the address it calls. A server connected before
 * stops working.
 */
export async function connectSiteServer(id: unknown): Promise<ConnectResult> {
    const site = await commissionable(id);
    if (!site) return { error: "Your account can't connect site servers to this site." };
    const { user } = await requireSession();

    const key = await connectAgent(site.id, user.id);
    revalidatePath("/command/settings");
    return { key, url: envPublic.NEXT_PUBLIC_URL };
}

/** Disconnects the site's server: its key stops working at once. */
export async function disconnectSiteServer(id: unknown) {
    const site = await commissionable(id);
    if (!site) return;
    await disconnectAgent(site.id);
    revalidatePath("/command/settings");
}
