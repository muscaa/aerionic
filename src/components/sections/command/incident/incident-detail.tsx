import { DownloadIcon, DroneIcon, FileTextIcon, PlayIcon, VideoIcon } from "lucide-react";

import { formatDuration } from "@shared/format";
import type { Evidence, Incident } from "@type/command";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Item,
    ItemActions,
    ItemContent,
    ItemDescription,
    ItemGroup,
    ItemMedia,
    ItemTitle,
} from "@/components/ui/item";
import { DescriptionList, Shot } from "@/components/sections/shared";
import { CctvStill } from "./cctv-still";
import { IncidentTimeline } from "./incident-timeline";
import { OutcomeBadge } from "../shared";

export function IncidentFootage({ incident }: { incident: Incident }) {
    return (
        <Card size="sm" className="gap-0 pb-0">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>Camera footage</CardTitle>
            </CardHeader>
            <div className="relative">
                <Shot
                    alt={`Still from ${incident.cameraId} at the ${incident.zone}`}
                    ratio="16/9"
                    className="border-0 bg-background"
                >
                    <CctvStill
                        id={incident.id}
                        cameraId={incident.cameraId}
                        zone={incident.zone}
                        at={incident.at}
                        vehicle={incident.outcome === "Authorised vehicle"}
                        className="absolute inset-0"
                    />
                </Shot>
                {/* TODO: play the clip once footage is served */}
                <Button
                    variant="outline"
                    size="icon-lg"
                    disabled
                    title="Playback isn't available yet"
                    aria-label="Play clip (not available yet)"
                    className="absolute bottom-5 left-5 z-30 bg-background/70 supports-backdrop-filter:backdrop-blur-md"
                >
                    <PlayIcon className="size-5" />
                </Button>
            </div>
        </Card>
    );
}

export function IncidentTimelineCard({ events }: { events: Incident["events"] }) {
    return (
        <Card size="sm">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>Timeline</CardTitle>
            </CardHeader>
            <CardContent>
                <IncidentTimeline events={events} />
            </CardContent>
        </Card>
    );
}

export function IncidentOutcome({ incident }: { incident: Incident }) {
    return (
        <Card size="sm">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>Outcome</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-5">
                <OutcomeBadge outcome={incident.outcome} />
                <DescriptionList
                    items={[
                        { term: "Time to review", detail: formatDuration(incident.reviewSeconds) },
                        { term: "Total duration", detail: formatDuration(incident.durationSeconds) },
                        { term: "Aerial unit", detail: incident.aerial ? "Deployed" : "Not needed" },
                        {
                            term: "Police ref.",
                            detail: incident.policeRef ? (
                                <span className="font-mono">{incident.policeRef}</span>
                            ) : (
                                "—"
                            ),
                        },
                    ]}
                />
            </CardContent>
        </Card>
    );
}

const EVIDENCE_ICONS = {
    video: VideoIcon,
    drone: DroneIcon,
    file: FileTextIcon,
} as const satisfies Record<Evidence["kind"], unknown>;

export function IncidentEvidence({ incident }: { incident: Incident }) {
    return (
        <Card size="sm">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>Evidence kept</CardTitle>
            </CardHeader>
            <CardContent>
                <ItemGroup className="gap-0 has-data-[size=sm]:gap-0">
                    {incident.evidence.map((file) => {
                        const Icon = EVIDENCE_ICONS[file.kind];
                        return (
                            <Item key={file.name} role="listitem" variant="list" size="sm" className="flex-nowrap first:pt-0 last:pb-0">
                                <ItemMedia variant="icon">
                                    <Icon />
                                </ItemMedia>
                                <ItemContent className="min-w-0">
                                    <ItemTitle className="line-clamp-none font-mono text-sm break-all">
                                        {file.name}
                                    </ItemTitle>
                                    <ItemDescription>
                                        {file.label} · {file.size}
                                    </ItemDescription>
                                </ItemContent>
                                <ItemActions>
                                    {/* TODO: download the file once evidence is served */}
                                    <Button
                                        variant="outline"
                                        size="icon-sm"
                                        disabled
                                        title="Downloads aren't available yet"
                                        aria-label={`Download ${file.name} (not available yet)`}
                                    >
                                        <DownloadIcon />
                                    </Button>
                                </ItemActions>
                            </Item>
                        );
                    })}
                </ItemGroup>
            </CardContent>
        </Card>
    );
}
