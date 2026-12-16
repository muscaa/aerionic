import { CheckIcon, XIcon } from "lucide-react";

import { cn } from "@shared/shadcn/utils";
import type { CameraState, DroneStage, Outcome, SiteStatus } from "@type/command";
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

const CAMERA_TONES = {
    Online: "success",
    Degraded: "warning",
    Offline: "destructive",
    Unknown: "outline",
} as const satisfies Record<CameraState, "success" | "warning" | "destructive" | "outline">;

export function CameraStateBadge({ state, className }: { state: CameraState; className?: string }) {
    return (
        <Badge variant={CAMERA_TONES[state]} className={cn(COMPACT, className)}>
            <StatusDot />
            {state}
        </Badge>
    );
}

const SITE_STATUS = {
    monitoring: { label: "Monitoring", variant: "success" },
    attention: { label: "Needs attention", variant: "warning" },
    paused: { label: "Intake paused", variant: "outline" },
} as const satisfies Record<SiteStatus, { label: string; variant: "success" | "warning" | "outline" }>;

/** A site's status; an incident in progress outranks whatever it is normally. */
export function SiteStatusBadge({ status, live, className }: { status: SiteStatus; live?: boolean; className?: string }) {
    if (live) {
        return (
            <Badge variant="destructive" className={cn(COMPACT, className)}>
                <StatusDot />
                Active incident
            </Badge>
        );
    }
    const { label, variant } = SITE_STATUS[status];
    return (
        <Badge variant={variant} className={cn(COMPACT, className)}>
            {variant !== "outline" && <StatusDot />}
            {label}
        </Badge>
    );
}

const DRONE_STAGE = {
    idle: { label: "Standby", variant: "outline" },
    requested: { label: "Requested", variant: "warning" },
    acknowledged: { label: "Acknowledged", variant: "default" },
    airborne: { label: "On scene", variant: "success" },
} as const satisfies Record<DroneStage, { label: string; variant: "outline" | "warning" | "default" | "success" }>;

export function droneStageLabel(stage: DroneStage) {
    return DRONE_STAGE[stage].label;
}

export function DroneStageBadge({ stage, className }: { stage: DroneStage; className?: string }) {
    const { label, variant } = DRONE_STAGE[stage];
    return (
        <Badge variant={variant} className={cn(COMPACT, className)}>
            {label}
        </Badge>
    );
}
