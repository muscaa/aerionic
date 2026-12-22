import { agentExists } from "@server/agents";
import { forAgent } from "@server/agents/http";
import { onSiteChange } from "@server/agents/notify";

export const dynamic = "force-dynamic";

/** A comment line every so often, so proxies (Cloudflare drops idle connections at 100 s) keep the stream open. */
const KEEPALIVE = 25_000;

/**
 * The agent's open line from the app: server-sent events, `config` once on connecting and again whenever the site's
 * cameras or clip settings change (the database announces it, `@server/agents/notify`), so the agent fetches its
 * config. Closed when the site server is disconnected; the agent reconnects whenever it drops.
 */
export const GET = forAgent(async (request, agent) => {
    const encoder = new TextEncoder();
    let close = () => {};

    const stream = new ReadableStream<Uint8Array>({
        start(controller) {
            let closed = false;
            const send = (text: string) => {
                if (!closed) controller.enqueue(encoder.encode(text));
            };

            const unsubscribe = onSiteChange(agent.siteId, () => {
                void agentExists(agent.id).then((exists) => {
                    if (exists) send("event: config\ndata: {}\n\n");
                    else close();
                });
            });
            const keepalive = setInterval(() => send(": keepalive\n\n"), KEEPALIVE);

            close = () => {
                if (closed) return;
                closed = true;
                clearInterval(keepalive);
                unsubscribe();
                try {
                    controller.close();
                } catch {
                    // already closed by the client
                }
            };
            request.signal.addEventListener("abort", close);

            // reconnect slowly if it drops, and fetch the config now
            send("retry: 5000\n\n");
            send("event: config\ndata: {}\n\n");
        },
        cancel() {
            close();
        },
    });

    return new Response(stream, {
        headers: {
            "Content-Type": "text/event-stream; charset=utf-8",
            "Cache-Control": "no-store, no-transform",
            Connection: "keep-alive",
            // nginx (Nginx Proxy Manager) passes it on as it comes instead of buffering it
            "X-Accel-Buffering": "no",
        },
    });
});
