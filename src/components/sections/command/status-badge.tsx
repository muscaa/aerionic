import { CheckIcon, XIcon } from "lucide-react";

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

/** A tick or a cross for whether an aerial unit went up; the label is kept for assistive tech. */
export function AerialMark({ aerial, className }: { aerial: boolean; className?: string }) {
    const label = aerial ? "Aerial unit deployed" : "Aerial unit not needed";
    const Icon = aerial ? CheckIcon : XIcon;

    return (
        <span title={label} className={cn("inline-flex", className)}>
            <Icon
                aria-hidden="true"
                className={cn("size-4", aerial ? "text-success" : "text-muted-foreground-soft")}
            />
            <span className="sr-only">{label}</span>
        </span>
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
