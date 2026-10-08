import { DroneIcon } from "lucide-react";

import { cn } from "@shared/shadcn/utils";
import type { Outcome } from "@type/command";
import { Badge } from "@/components/ui/badge";

/** The compact padding badges take inside table rows and list items. */
const COMPACT = "px-2.5 py-1.5";

const OUTCOME_TONES = {
    "False alarm": "outline",
    "Resolved on site": "success",
    "Intruder left site": "success",
    "Passed to police": "warning",
    "Authorised vehicle": "outline",
    "Equipment fault": "outline",
} as const satisfies Record<Outcome, "success" | "warning" | "outline">;

/** A rotated square, matching the bullets in `FeatureList`. */
export function StatusDot() {
    return <span aria-hidden="true" className="size-1.5 shrink-0 rotate-45 bg-current" />;
}

export function OutcomeBadge({ outcome, className }: { outcome: Outcome; className?: string }) {
    return (
        <Badge variant={OUTCOME_TONES[outcome]} className={cn(COMPACT, className)}>
            {outcome}
        </Badge>
    );
}

/** Icon-only so it fits a table column; the label is kept for assistive tech. */
export function AerialBadge({ aerial, className }: { aerial: boolean; className?: string }) {
    return aerial ? (
        <Badge title="Aerial unit deployed" className={cn("p-1.5", className)}>
            <DroneIcon />
            <span className="sr-only">Aerial unit deployed</span>
        </Badge>
    ) : (
        <Badge variant="ghost" title="Aerial unit not needed" className={className}>
            <span aria-hidden="true">—</span>
            <span className="sr-only">Aerial unit not needed</span>
        </Badge>
    );
}

export function OnlineBadge({ online, className }: { online: boolean; className?: string }) {
    return (
        <Badge variant={online ? "success" : "warning"} className={cn(COMPACT, className)}>
            <StatusDot />
            {online ? "Online" : "Offline"}
        </Badge>
    );
}
