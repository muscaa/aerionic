"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { zfd } from "zod-form-data";

import { getSite, getViewer } from "@server/command";
import * as sites from "@server/command/sites";
import { ensureCamera, playerUrl, publishCamera, streamingConfigured, unpublishCamera } from "@server/streams";
import { can } from "@shared/auth";

/** Site pages, settings and the owner portal all list cameras. */
function refresh() {
    revalidatePath("/command", "layout");
}

/** rtsp://user:pass@192.168.1.20:554/stream1 */
const streamUrl = z
    .url("Enter the camera's stream address.")
    .refine((url) => /^rtsps?:\/\//i.test(url), "Use the camera's RTSP address: rtsp://…")
    .max(500);

const cameraFields = {
    zone: zfd.text(z.string("Say where the camera looks.").trim().max(80)),
    model: zfd.text(z.string().trim().max(80).optional()).transform((value) => value ?? ""),
};

const addSchema = zfd.formData({ ...cameraFields, siteId: zfd.text(z.string()), streamUrl: zfd.text(streamUrl) });
const updateSchema = zfd.formData({ ...cameraFields, id: zfd.text(z.string()), streamUrl: zfd.text(streamUrl) });

export interface CameraFormState {
    properties?: Partial<Record<"zone" | "model" | "streamUrl", { errors: string[] }>>;
    error?: string;
    saved?: boolean;
    /** saved, but the streaming server didn't take it: the live view won't work until it does */
    notStreaming?: boolean;
}

/** Whether the signed-in user may change cameras at this site; signed-out callers are sent to the login page. */
async function mayManage(siteId: string) {
    const viewer = await getViewer();
    return can(viewer, { property: ["update"] }) && !!(await getSite(viewer, siteId));
}

/** Tells the streaming server about a camera; false when it isn't set up or refused it. */
async function publish(id: string, url: string) {
    if (!streamingConfigured()) return false;
    try {
        await publishCamera(id, url);
        return true;
    } catch (error) {
        console.error(error);
        return false;
    }
}

export async function addCamera(_: unknown, formData: FormData): Promise<CameraFormState> {
    const result = addSchema.safeParse(formData);
    if (!result.success) {
        return { properties: z.treeifyError(result.error).properties };
    }
    const { siteId, ...values } = result.data;
    if (!(await mayManage(siteId))) {
        return { error: "Your account can't change this site's cameras." };
    }

    const created = await sites.insertCamera(siteId, values);
    const streaming = await publish(created.id, created.streamUrl);
    refresh();
    return { saved: true, notStreaming: !streaming };
}

export async function updateCamera(_: unknown, formData: FormData): Promise<CameraFormState> {
    const result = updateSchema.safeParse(formData);
    if (!result.success) {
        return { properties: z.treeifyError(result.error).properties };
    }
    const existing = await sites.getCameraRow(result.data.id);
    if (!existing || !(await mayManage(existing.siteId))) {
        return { error: "This camera doesn't exist any more." };
    }

    const updated = await sites.updateCamera(existing.id, result.data);
    const streaming = updated.streamUrl === existing.streamUrl || (await publish(updated.id, updated.streamUrl));
    refresh();
    return { saved: true, notStreaming: !streaming };
}

export async function deleteCamera(id: unknown) {
    const existing = typeof id === "string" ? await sites.getCameraRow(id) : undefined;
    if (!existing || !(await mayManage(existing.siteId))) return;

    await sites.deleteCamera(existing.id);
    await unpublishCamera(existing.id);
    refresh();
}

export type StreamResult = { url: string } | { error: string };

/**
 * The player page for a camera's live view, for anyone who can see its site (owners included). Makes sure the
 * streaming server is pulling the camera first: it forgets cameras when it restarts.
 */
export async function prepareStream(cameraId: unknown): Promise<StreamResult> {
    const row = typeof cameraId === "string" ? await sites.getCameraRow(cameraId) : undefined;
    const viewer = await getViewer();
    if (!row || !(await getSite(viewer, row.siteId))) {
        return { error: "This camera doesn't exist any more." };
    }
    if (!streamingConfigured()) {
        return { error: "Live view isn't set up yet: the streaming server isn't configured." };
    }

    try {
        await ensureCamera(row.id, row.streamUrl);
    } catch (error) {
        console.error(`Couldn't prepare camera ${row.id}'s stream:`, error);
        return { error: "The streaming server isn't answering. Try again in a minute." };
    }
    return { url: playerUrl(row.id) };
}
