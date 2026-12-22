import { ClockIcon, ExternalLinkIcon } from "lucide-react";

import type { LiveIncident, Property, SiteSettings } from "@type/command";
import { Link } from "@/components/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CommandPageHeader, ElapsedTime } from "../shared";
import { IncidentTimelineCard } from "./incident-detail";
import { LiveFeeds } from "./live-feeds";
import { LiveRefresh } from "./live-refresh";
import { ResponsePanel } from "./response-panel";

/** Where the site's response requests go, by its settings. */
function requestsTo(settings: SiteSettings) {
    if (settings.responseMode === "test") return "Test recipient (test mode)";
    return settings.flightOpsContact ?? "No contact set";
}

export interface LiveIncidentViewProps {
    incident: LiveIncident;
    site: Property;
    /** The server's clock when it rendered, for the open timer. */
    now: number;
    /** Owners watch; operators act. */
    readOnly?: boolean;
}

/** The response workspace for an incident that's still open. */
export function LiveIncidentView({ incident, site, now, readOnly }: LiveIncidentViewProps) {
    const waiting = incident.drone.stage === "requested" || incident.drone.stage === "acknowledged";

    return (
        <>
            <CommandPageHeader
                eyebrow={`${incident.id} · ${incident.propertyName}`}
                title={incident.zone}
                description={`${incident.type} · ${incident.cameraId} · ${incident.assignedTo ? `Assigned to ${incident.assignedTo}` : "Not assigned yet"}`}
                actions={(
                    <>
                        {incident.test && <Badge variant="outline" className="h-10">Test</Badge>}
                        <Badge variant={incident.classification ? "warning" : "destructive"} className="h-10">
                            {incident.classification ? `${incident.classification} detected` : "Unreviewed event"}
                        </Badge>
                        <Badge variant="outline" className="h-10 gap-2 text-foreground">
                            <ClockIcon />
                            Open
                            <ElapsedTime since={incident.openedAt} now={now} className="tabular-nums" />
                        </Badge>
                        {!readOnly && (
                            <Button
                                variant="outline"
                                size="sm"
                                render={(
                                    <Link to={`/command/sites/${site.code}`}>
                                        <ExternalLinkIcon data-icon="inline-start" />
                                        View site
                                    </Link>
                                )}
                            />
                        )}
                    </>
                )}
            />

            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
                <div className="grid min-w-0 gap-5">
                    <LiveFeeds incident={incident} />
                    <IncidentTimelineCard events={incident.events} />
                </div>
                <ResponsePanel
                    incident={incident}
                    aerialPartner={site.aerialPartner ?? "Not set"}
                    requestsTo={requestsTo(site.settings)}
                    readOnly={readOnly}
                />
            </div>

            <LiveRefresh active={waiting} />
        </>
    );
}
