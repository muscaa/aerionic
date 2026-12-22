import { agentConfigFor, recordHeartbeat } from "@server/agents";
import { forAgent, problem, readBody, reply } from "@server/agents/http";
import { heartbeat } from "@shared/agent";

export const dynamic = "force-dynamic";

/**
 * The agent calling in, every minute: it's alive, and how each camera's stream is. Answered with the current config
 * revision, so an agent that missed a change on its event stream fetches it anyway.
 */
export const POST = forAgent(async (request, agent) => {
    const report = await readBody(request, heartbeat);
    if (report instanceof Response) return report;

    await recordHeartbeat(agent, report);
    const config = await agentConfigFor(agent.siteId);
    return config ? reply({ revision: config.revision }) : problem(404, "The site is gone");
});
