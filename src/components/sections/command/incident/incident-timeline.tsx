import {
    CheckIcon,
    DroneIcon,
    EyeIcon,
    NotebookPenIcon,
    SirenIcon,
    TriangleAlertIcon,
    type LucideIcon,
} from "lucide-react";

import { cn } from "@shared/shadcn/utils";
import { formatDate, formatTimeSeconds } from "@shared/format";
import type { IncidentEvent, IncidentEventKind } from "@type/command";
import { TextP, TextSpan } from "@/components/typography";

const KINDS: Record<IncidentEventKind, { icon: LucideIcon; tone: string }> = {
    alert: { icon: TriangleAlertIcon, tone: "border-color4-line bg-color4-background text-destructive" },
    review: { icon: EyeIcon, tone: "border-border bg-muted text-foreground-soft" },
    note: { icon: NotebookPenIcon, tone: "border-border bg-muted text-foreground-soft" },
    drone: { icon: DroneIcon, tone: "border-color1-line bg-color1-background text-accent-foreground" },
    police: { icon: SirenIcon, tone: "border-color3-line bg-color3-background text-warning" },
    done: { icon: CheckIcon, tone: "border-color2-line bg-color2-background text-success" },
};

/**
 * Events in order down a hairline rail, each marked by a tinted square for its
 * kind. shadcn has no timeline primitive, so this is a local one.
 */
export function IncidentTimeline({ events }: { events: readonly IncidentEvent[] }) {
    return (
        <ol className="grid">
            {events.map((event, i) => {
                const { icon: Icon, tone } = KINDS[event.kind];
                return (
                    <li
                        key={`${event.at}-${i}`}
                        className="group/event relative grid grid-cols-[2rem_minmax(0,1fr)] gap-x-4 pb-6 last:pb-0"
                    >
                        {/* rail down to the next event */}
                        <span
                            aria-hidden="true"
                            className="absolute top-9 bottom-1 left-4 w-px -translate-x-1/2 bg-border group-last/event:hidden"
                        />
                        <span className={cn("grid size-8 place-items-center border", tone)}>
                            <Icon className="size-4" />
                        </span>
                        <div className="grid gap-1 pt-0.5">
                            <TextSpan variant="muted-soft" size="label" font="mono2" className="tabular-nums">
                                {formatDate(event.at)} · {formatTimeSeconds(event.at)}
                            </TextSpan>
                            <span className="font-heading text-h4 text-foreground">{event.title}</span>
                            <TextP variant="muted" size="sm">
                                {event.detail}
                            </TextP>
                        </div>
                    </li>
                );
            })}
        </ol>
    );
}
