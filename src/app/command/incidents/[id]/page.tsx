import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DownloadIcon } from "lucide-react";

import { getIncident, getOwner } from "@server/command";
import { formatDate, formatTime } from "@shared/format";
import { incidentTimelineToCsv } from "@shared/incidents";
import { pageMetadata } from "@shared/seo";
import { DownloadButton } from "@/components/download-button";
import { Badge } from "@/components/ui/badge";
import { CommandPageHeader } from "@/components/sections/command/shared";
import {
    IncidentEvidence,
    IncidentFootage,
    IncidentOutcome,
    IncidentTimelineCard,
} from "@/components/sections/command/incident";

type Props = PageProps<"/command/incidents/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { id } = await params;
    return pageMetadata({
        title: decodeURIComponent(id),
        description: "The full timeline, outcome and evidence for this incident.",
        path: `/command/incidents/${id}`,
    });
}

export default async function Page({ params }: Props) {
    const { id } = await params;
    const owner = await getOwner();
    const incident = await getIncident(owner, decodeURIComponent(id));
    if (!incident) notFound();

    return (
        <>
            <CommandPageHeader
                eyebrow={incident.propertyName}
                title={<span className="font-mono">{incident.id}</span>}
                description={`${incident.type} · ${incident.zone} · ${incident.cameraId} · ${formatDate(incident.at)}, ${formatTime(incident.at)}`}
                actions={(
                    <>
                        <Badge variant={incident.status === "Closed" ? "outline" : "success"} className="h-10">
                            {incident.status}
                        </Badge>
                        <DownloadButton
                            variant="outline"
                            size="sm"
                            filename={`${incident.id.toLowerCase()}-timeline.csv`}
                            content={incidentTimelineToCsv(incident)}
                        >
                            <DownloadIcon data-icon="inline-start" />
                            Timeline CSV
                        </DownloadButton>
                    </>
                )}
            />

            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,21.25rem)]">
                <div className="grid min-w-0 gap-5">
                    <IncidentFootage incident={incident} />
                    <IncidentTimelineCard incident={incident} />
                </div>
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-1">
                    <IncidentOutcome incident={incident} />
                    <IncidentEvidence incident={incident} />
                </div>
            </div>
        </>
    );
}
