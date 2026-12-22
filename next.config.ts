import type { NextConfig } from "next";
import { withWorkflow } from "workflow/next";

const nextConfig: NextConfig = {
    agentRules: false,
    allowedDevOrigins: ["musca.dev", "*.musca.dev", "192.168.0.100", "192.168.0.150"],
    // a self-contained server.js with only the node_modules it uses, which is what the Dockerfile ships
    output: "standalone",
    // loaded from node_modules at runtime rather than bundled (src/instrumentation.ts): the Postgres world's queue,
    // graphile-worker, finds its own files on disk
    serverExternalPackages: ["@workflow/world-postgres", "graphile-worker"],
};

// compiles `"use workflow"` / `"use step"` code (src/workflows) and adds the engine's routes, /.well-known/workflow/…
export default withWorkflow(nextConfig);
