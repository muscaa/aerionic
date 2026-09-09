import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    agentRules: false,
    allowedDevOrigins: ["musca.dev", "*.musca.dev"],
};

export default nextConfig;
