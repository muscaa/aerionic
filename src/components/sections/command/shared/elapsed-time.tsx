"use client";

import { useEffect, useState } from "react";

function format(ms: number) {
    const total = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    const mm = String(m).padStart(2, "0");
    const ss = String(s).padStart(2, "0");
    return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export interface ElapsedTimeProps {
    /** Epoch milliseconds the clock counts from. */
    since: number;
    /**
     * The server's clock when it rendered. Seeding with it keeps the server
     * and the first client render identical; the clock then ticks locally.
     */
    now: number;
    className?: string;
}

/** A live mm:ss (or h:mm:ss) count since `since`. */
export function ElapsedTime({ since, now, className }: ElapsedTimeProps) {
    const [current, setCurrent] = useState(now);

    useEffect(() => {
        const id = setInterval(() => setCurrent(Date.now()), 1000);
        return () => clearInterval(id);
    }, []);

    return (
        <time className={className} dateTime={new Date(since).toISOString()}>
            {format(current - since)}
        </time>
    );
}
