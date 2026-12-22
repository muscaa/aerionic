import { forAgent, readBody, reply } from "@server/agents/http";
import { raiseAlarm } from "@server/command/alarms";
import { getCameraRow } from "@server/command/sites";
import { alarm, type AlarmReply } from "@shared/agent";

export const dynamic = "force-dynamic";

/** A detection alert from the site's camera AI: opens an incident, adds to one, or is ignored (`AlarmReply`). */
export const POST = forAgent(async (request, agent) => {
    const body = await readBody(request, alarm);
    if (body instanceof Response) return body;

    // only the agent's own site's cameras
    const camera = await getCameraRow(body.cameraId);
    if (!camera || camera.siteId !== agent.siteId) {
        return reply({ outcome: "ignored", reason: "not one of this site's cameras" } satisfies AlarmReply);
    }

    const result = await raiseAlarm(body);
    if (result.outcome !== "ignored") console.log(`[alarms] ${body.externalId} on camera ${camera.id}: ${result.outcome} ${result.incident}`);
    return reply(result satisfies AlarmReply);
});
