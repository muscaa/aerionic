"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { zfd } from "zod-form-data";

import { getSite, getViewer } from "@server/command";
import * as sites from "@server/command/sites";
import { playerUrl, streamingConfigured } from "@server/streams";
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

const streamFields = {
    ...cameraFields,
    streamUrl: zfd.text(streamUrl),
    // optional: without it, the AI watches the full stream
    detectStreamUrl: zfd.text(streamUrl.optional()).transform((value) => value ?? null),
};

const addSchema = zfd.formData({ ...streamFields, siteId: zfd.text(z.string()) });
const updateSchema = zfd.formData({ ...streamFields, id: zfd.text(z.string()) });

export interface CameraFormState {
    properties?: Partial<Record<"zone" | "model" | "streamUrl" | "detectStreamUrl", { errors: string[] }>>;
    error?: string;
    saved?: boolean;
}

/** Whether the signed-in user may change cameras at this site; signed-out callers are sent to the login page. */
async function mayManage(siteId: string) {
    const viewer = await getViewer();
    return can(viewer, { property: ["update"] }) && !!(await getSite(viewer, siteId));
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

    // the site's agent hears of it from the database and sets the camera up
    await sites.insertCamera(siteId, values);
    refresh();
    return { saved: true };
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

    await sites.updateCamera(existing.id, result.data);
    refresh();
    return { saved: true };
}

export async function deleteCamera(id: unknown) {
    const existing = typeof id === "string" ? await sites.getCameraRow(id) : undefined;
    if (!existing || !(await mayManage(existing.siteId))) return;

    await sites.deleteCamera(existing.id);
    refresh();
}

export type StreamResult = { url: string } | { error: string };

/**
 * The player page for a camera's live view, for anyone who can see its site (owners included). The site's agent keeps
 * the streaming server pulling the camera.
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
    return { url: playerUrl(row.id) };
}
