import { DownloadIcon, DroneIcon, FileTextIcon, PlayIcon, VideoIcon } from "lucide-react";

import { formatDuration } from "@shared/format";
import type { Evidence, Incident } from "@type/command";
import { TextP } from "@/components/typography";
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

/** The camera AI's snapshot of what raised the alarm, from evidence storage (the app sends the browser on to it). */
export function DetectionSnapshot({ src, alt }: { src: string; alt: string }) {
    return (
        // eslint-disable-next-line @next/next/no-img-element -- a signed storage URL behind a redirect, not optimisable
        <img src={src} alt={alt} className="aspect-video w-full bg-black object-contain" />
    );
}

/** The clip around the alarm, from evidence storage; starts on the snapshot. */
export function IncidentClip({ src, poster, title }: { src: string; poster: string | null; title: string }) {
    return (
        <video
            src={src}
            poster={poster ?? undefined}
            controls
            playsInline
            preload="metadata"
            title={title}
            className="aspect-video w-full bg-black object-contain"
        />
    );
}

export function IncidentFootage({ incident }: { incident: Incident }) {
    return (
        <Card size="sm" className="gap-0 pb-0">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>Camera footage</CardTitle>
            </CardHeader>
            <div className="relative">
                {incident.clip ? (
                    <IncidentClip src={incident.clip} poster={incident.snapshot} title={`Clip from ${incident.cameraId} at the ${incident.zone}`} />
                ) : incident.snapshot ? (
                    <DetectionSnapshot src={incident.snapshot} alt={`What ${incident.cameraId} saw at the ${incident.zone}`} />
                ) : (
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
                )}
                {!incident.clip && (
                    <Button
                        variant="outline"
                        size="icon-lg"
                        disabled
                        title="No clip was kept for this incident"
                        aria-label="Play clip (none kept)"
                        className="absolute bottom-5 left-5 z-30 bg-background/70 supports-backdrop-filter:backdrop-blur-md"
                    >
                        <PlayIcon className="size-5" />
                    </Button>
                )}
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
                {incident.evidence.length ? (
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
                                            {[file.label, file.size].filter(Boolean).join(" · ")}
                                        </ItemDescription>
                                    </ItemContent>
                                    <ItemActions>
                                        <Button
                                            variant="outline"
                                            size="icon-sm"
                                            aria-label={`Download ${file.name}`}
                                            render={<a href={file.href ?? undefined} />}
                                        >
                                            <DownloadIcon />
                                        </Button>
                                    </ItemActions>
                                </Item>
                            );
                        })}
                    </ItemGroup>
                ) : (
                    <TextP variant="muted" size="sm">
                        Nothing kept yet. Clips and snapshots are saved for incidents raised by a camera alarm.
                    </TextP>
                )}
            </CardContent>
        </Card>
    );
}
