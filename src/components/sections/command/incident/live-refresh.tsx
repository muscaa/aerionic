"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Re-renders the page every few seconds while something outside the portal
 * is due to change it — flight operations acknowledging, the drone arriving.
 */
export function LiveRefresh({ active, interval = 3000 }: { active: boolean; interval?: number }) {
    const router = useRouter();

    useEffect(() => {
        if (!active) return;
        const id = setInterval(() => router.refresh(), interval);
        return () => clearInterval(id);
    }, [active, interval, router]);

    return null;
}
