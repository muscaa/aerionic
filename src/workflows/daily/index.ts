import { start } from "workflow/api";
import { cleanAuth } from "../clean-auth";
import { expireEvidence } from "../expire-evidence";

/**
 * The jobs run every night, started at 3:00 by `src/instrumentation.ts`: each one its own run, with its own retries,
 * so one failing doesn't stop the others. Add new daily jobs here.
 */
export async function dailyJobs() {
    "use workflow";

    const runs = [
        await start(cleanAuth),
        await start(expireEvidence),
    ];
    return { runIds: runs.map((run) => run.runId) };
}
