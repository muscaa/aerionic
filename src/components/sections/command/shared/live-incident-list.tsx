import { ArrowRightIcon } from "lucide-react";

import type { LiveIncident } from "@type/command";
import { Link } from "@/components/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Item,
    ItemActions,
    ItemContent,
    ItemDescription,
    ItemGroup,
    ItemMedia,
    ItemTitle,
} from "@/components/ui/item";
import { ElapsedTime } from "./elapsed-time";
import { DroneStageBadge } from "./status-badge";

export interface LiveIncidentListProps {
    incidents: readonly LiveIncident[];
    /** The server's clock, so every timer starts from the same moment. */
    now: number;
}

/** Incidents being handled right now, each with how long it's been open. */
export function LiveIncidentList({ incidents, now }: LiveIncidentListProps) {
    return (
        <ItemGroup className="gap-0 has-data-[size=sm]:gap-0">
            {incidents.map((incident) => (
                <Item key={incident.id} role="listitem" variant="list" size="sm" className="first:pt-0 last:pb-0">
                    <ItemMedia>
                        <span aria-hidden="true" className="size-2 rotate-45 animate-pulse bg-destructive" />
                    </ItemMedia>
                    <ItemContent className="gap-2">
                        <ItemTitle className="line-clamp-none">
                            {incident.propertyName} · {incident.zone}
                        </ItemTitle>
                        <ItemDescription>
                            {incident.id} · {incident.cameraId} · {incident.type}
                        </ItemDescription>
                        <div className="flex flex-wrap items-center gap-2">
                            {incident.test && <Badge variant="outline">Test</Badge>}
                            <Badge variant={incident.classification ? "warning" : "outline"} className="px-2.5 py-1.5">
                                {incident.classification ?? "Unreviewed"}
                            </Badge>
                            <DroneStageBadge stage={incident.drone.stage} />
                            <ElapsedTime
                                since={incident.openedAt}
                                now={now}
                                className="font-mono text-label text-muted-foreground tabular-nums"
                            />
                        </div>
                    </ItemContent>
                    <ItemActions>
                        <Button
                            variant="outline"
                            size="xs"
                            render={(
                                <Link to={`/command/incidents/${incident.id}`}>
                                    Open
                                    <ArrowRightIcon data-icon="inline-end" />
                                </Link>
                            )}
                        />
                    </ItemActions>
                </Item>
            ))}
        </ItemGroup>
    );
}
