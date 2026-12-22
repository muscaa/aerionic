/** What every `/api/agent/*` route does first: check the key, and read the body against its schema. */
import type { z } from "zod";
import { authenticateAgent } from "./index";

export type Agent = NonNullable<Awaited<ReturnType<typeof authenticateAgent>>>;

export function problem(status: number, error: string) {
    return Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
}

export function reply(body: unknown) {
    return Response.json(body, { headers: { "Cache-Control": "no-store" } });
}

/** Runs `handler` for a request from a connected site server; anything else gets a 401. */
export function forAgent<C>(handler: (request: Request, agent: Agent, context: C) => Promise<Response>) {
    return async (request: Request, context: C) => {
        const agent = await authenticateAgent(request);
        if (!agent) return problem(401, "Unknown or revoked site server key");
        return handler(request, agent, context);
    };
}

/** The request's JSON body, checked; a 400 response when it isn't what's expected. */
export async function readBody<T extends z.ZodType>(request: Request, schema: T): Promise<z.infer<T> | Response> {
    const body = await request.json().catch(() => undefined);
    const result = schema.safeParse(body);
    return result.success ? result.data : problem(400, result.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; "));
}
