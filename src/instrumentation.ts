/**
 * Runs once when the server starts (Next's startup hook; the only one it has). Only for the workflow engine: when
 * WORKFLOW_TARGET_WORLD says Postgres (the app stack sets it), runs are kept in the database so they survive restarts,
 * and its worker, started here, picks them up from there. It also starts the nightly jobs at 3:00, the server's time
 * (UTC in the container). Without the variable, in development, the engine keeps its runs in .workflow-data/ and
 * nothing is started.
 */
export async function register() {
    if (process.env.NEXT_RUNTIME !== "nodejs") return;
    if (process.env.WORKFLOW_TARGET_WORLD !== "@workflow/world-postgres") return;

    // imported by name, not by the engine at runtime, so the build traces it into the standalone output;
    // DATABASE_URL, unless WORKFLOW_POSTGRES_URL points elsewhere; its tables come from server/migrate.ts
    const { createWorld } = await import("@workflow/world-postgres");
    const { setWorld } = await import("workflow/runtime");
    const world = createWorld();
    setWorld(world);
    await world.start?.();

    scheduleDaily();
}

const DAILY_HOUR = 3;

/** Starts the `dailyJobs` workflow every day at DAILY_HOUR; the workflow does the work, with retries. */
function scheduleDaily() {
    const next = new Date();
    next.setHours(DAILY_HOUR, 0, 0, 0);
    if (next.getTime() <= Date.now()) next.setDate(next.getDate() + 1);

    setTimeout(async () => {
        try {
            const { start } = await import("workflow/api");
            const { dailyJobs } = await import("@/workflows/daily");
            const run = await start(dailyJobs);
            console.log(`[daily] started run ${run.runId}`);
        } catch (error) {
            console.error("[daily] couldn't start the nightly jobs:", error);
        } finally {
            // recomputed each time, so it stays at DAILY_HOUR across daylight saving and slow starts
            scheduleDaily();
        }
    }, next.getTime() - Date.now());
}
