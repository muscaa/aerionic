import { getSite, getViewer } from "@server/command";
import { findEvidence } from "@server/command/incidents";
import { downloadUrl, storageConfigured } from "@server/storage";

export const dynamic = "force-dynamic";

/**
 * A piece of an incident's evidence, for anyone who can see its site (owners included): sends the browser on to the
 * file in storage with a short-lived signed URL, so the app never carries it. `?download=<file name>` saves it under
 * that name instead of showing it.
 */
export async function GET(request: Request, { params }: RouteContext<"/api/incidents/[id]/evidence/[evidenceId]">) {
    const { id, evidenceId } = await params;
    const viewer = await getViewer();
    const found = await findEvidence(id, evidenceId);
    if (!found || !(await getSite(viewer, found.siteId)) || !storageConfigured()) {
        return new Response("Not found", { status: 404 });
    }

    const name = new URL(request.url).searchParams.get("download");
    const download = name === null ? undefined : /^[\w.-]{1,100}$/.test(name) ? name : "evidence";
    const url = await downloadUrl(found.key, { contentType: found.contentType, download });
    // the signed URL expires; never keep the redirect
    return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "private, no-store" } });
}
