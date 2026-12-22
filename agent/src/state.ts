/**
 * What the agent keeps across restarts, in DATA_DIR/state.json: the last config it got (so the site keeps working
 * while the app can't be reached), the work it still has to send, and what it learned about each stream. Small, and
 * written whole each time (to a temporary file, then renamed, so a crash never leaves half a file).
 */
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { AgentConfig } from "@shared/agent";
import { env } from "./env";
import type { Job } from "./jobs";

export interface State {
    config: AgentConfig | null;
    jobs: Job[];
    /** each detect stream's resolution, by its RTSP source: Frigate needs it, and probing a stream takes a while */
    resolutions: Record<string, { width: number; height: number }>;
    /** what the app said about each alarm still being worked on: evidence for an ignored one isn't sent */
    alarms: Record<string, { outcome: string; at: number }>;
}

const file = join(env.DATA_DIR, "state.json");

function load(): State {
    const empty: State = { config: null, jobs: [], resolutions: {}, alarms: {} };
    try {
        return { ...empty, ...JSON.parse(readFileSync(file, "utf8")) };
    } catch {
        return empty;
    }
}

export const state = load();

export function save() {
    mkdirSync(env.DATA_DIR, { recursive: true });
    writeFileSync(`${file}.tmp`, JSON.stringify(state));
    renameSync(`${file}.tmp`, file);
}
