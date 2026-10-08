/**
 * Display formatting for portal records. Pinned to London time so the server
 * and the browser agree on what an incident's date and time read as.
 */

const TIME_ZONE = "Europe/London";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: TIME_ZONE,
});

const timeFormat = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: TIME_ZONE,
});

const timeSecondsFormat = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
    timeZone: TIME_ZONE,
});

/** `08 Oct 2026` */
export function formatDate(at: number) {
    return dateFormat.format(at);
}

/** `23:41` */
export function formatTime(at: number) {
    return timeFormat.format(at);
}

/** `23:41:07` */
export function formatTimeSeconds(at: number) {
    return timeSecondsFormat.format(at);
}

/** `42 s`, `3 min`, `3 min 12 s` */
export function formatDuration(seconds: number) {
    if (seconds < 60) return `${seconds} s`;
    const minutes = Math.floor(seconds / 60);
    const rest = seconds % 60;
    return rest ? `${minutes} min ${rest} s` : `${minutes} min`;
}
