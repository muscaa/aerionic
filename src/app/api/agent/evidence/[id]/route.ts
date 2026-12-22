import { forAgent, problem, reply } from "@server/agents/http";
import { completeEvidence, dropEvidence, findPendingEvidence } from "@server/command/incidents";
import { deleteObjects, objectSize } from "@server/storage";
import { EVIDENCE_MAX_BYTES } from "@shared/agent";

export const dynamic = "force-dynamic";

/** The agent finished uploading: checked in storage, then shown with the incident. */
export const POST = forAgent<RouteContext<"/api/agent/evidence/[id]">>(async (_, agent, { params }) => {
    const { id } = await params;
    const pending = /^[0-9a-f-]{36}$/i.test(id) ? await findPendingEvidence(id) : undefined;
    if (!pending || pending.siteId !== agent.siteId) return problem(404, "No such upload");
    if (pending.uploadedAt) return reply({ ok: true });

    const size = await objectSize(pending.key);
    if (size === null) return problem(409, "The file isn't in storage: upload it first");
    if (size > EVIDENCE_MAX_BYTES[pending.kind as keyof typeof EVIDENCE_MAX_BYTES]) {
        await deleteObjects([pending.key]);
        await dropEvidence(pending.id);
        return problem(413, "Too large");
    }

    await completeEvidence(pending.id, size);
    return reply({ ok: true });
});
