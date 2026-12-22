import { agentConfigFor } from "@server/agents";
import { forAgent, problem, reply } from "@server/agents/http";

export const dynamic = "force-dynamic";

/** The site's cameras and clip settings, for its agent to set up (`AgentConfig` in `@shared/agent`). */
export const GET = forAgent(async (_, agent) => {
    const config = await agentConfigFor(agent.siteId);
    return config ? reply(config) : problem(404, "The site is gone");
});
