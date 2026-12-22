import { v7 as uuidv7 } from "uuid";

import { forAgent, readBody, reply } from "@server/agents/http";
import { addEvidence, findIncidentByAlarm } from "@server/command/incidents";
import { getCameraRow } from "@server/command/sites";
import { storageConfigured, uploadUrl } from "@server/storage";
import { EVIDENCE_TYPES, evidenceRequest, type EvidenceReply } from "@shared/agent";

export const dynamic = "force-dynamic";

const EXTENSIONS: Record<string, string> = { "image/jpeg": "jpg", "video/mp4": "mp4" };

/**
 * The agent is about to upload a snapshot or clip for an alarm: answered with a signed URL to PUT it to, straight into
 * storage, or why not (`EvidenceReply`). It counts once the agent confirms the upload (`./[id]`).
 */
export const POST = forAgent(async (request, agent) => {
    const body = await readBody(request, evidenceRequest);
    if (body instanceof Response) return body;
    const refuse = (reason: string) => reply({ accepted: false, reason } satisfies EvidenceReply);

    if (!(EVIDENCE_TYPES[body.kind] as readonly string[]).includes(body.contentType)) {
        return refuse(`a ${body.kind} can't be ${body.contentType}`);
    }
    if (!storageConfigured()) return refuse("evidence storage isn't set up");

    const incident = await findIncidentByAlarm(body.externalId);
    if (!incident || incident.siteId !== agent.siteId) return refuse("no incident for this alarm");
    const camera = await getCameraRow(body.cameraId);
    if (!camera || camera.siteId !== agent.siteId) return refuse("not one of this site's cameras");

    const id = uuidv7();
    const key = `sites/${agent.siteId}/incidents/${incident.id}/${id}.${EXTENSIONS[body.contentType]}`;
    await addEvidence({ id, incidentId: incident.id, cameraId: camera.id, kind: body.kind, key, contentType: body.contentType, capturedAt: body.capturedAt });
    return reply({ accepted: true, id, uploadUrl: await uploadUrl(key) } satisfies EvidenceReply);
});
