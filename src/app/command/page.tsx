import { PlusIcon } from "lucide-react";

import {
    getIncidents,
    getIncidentsFor,
    getIncidentStats,
    getLiveIncidents,
    getSelectedProperty,
    getServerTime,
    getViewer,
    getWorkspaceStats,
    propertiesFor,
} from "@server/command";
import type { Owner, Viewer } from "@type/command";
import { Button } from "@/components/ui/button";
import {
    CommandPageHeader,
    ReportIncidentDialog,
    reportSites,
    StatGrid,
} from "@/components/sections/command/shared";
import {
    ActiveIncidentsCard,
    LiveBanner,
    PropertyCameras,
    PropertyCover,
    PropertyOverview,
    PropertyStats,
    RecentIncidents,
    SiteStatusList,
} from "@/components/sections/command/overview";

const firstName = (name: string) => name.split(/\s+/)[0];

async function OwnerOverview({ viewer, owner }: { viewer: Viewer; owner: Owner }) {
    const property = await getSelectedProperty(owner);
    const [incidents, live, now] = await Promise.all([
        getIncidents(property),
        getLiveIncidents(viewer),
        getServerTime(),
    ]);
    const stats = await getIncidentStats(incidents);
    const liveHere = live.find((i) => i.propertyId === property.id);

    return (
        <>
            <CommandPageHeader eyebrow={owner.company} title={`Welcome back, ${firstName(owner.name)}`} />

            {liveHere && <LiveBanner incident={liveHere} now={now} />}

            <PropertyStats stats={stats} />

            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,21.25rem)]">
                <PropertyOverview property={property} />
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-1">
                    <PropertyCover property={property} />
                    <PropertyCameras property={property} />
                </div>
            </div>

            <RecentIncidents incidents={incidents.slice(0, 5)} />
        </>
    );
}

async function OperatorOverview({ viewer }: { viewer: Extract<Viewer, { role: "operator" }> }) {
    const sites = propertiesFor(viewer);
    const [live, incidents, now] = await Promise.all([
        getLiveIncidents(viewer),
        getIncidentsFor(sites),
        getServerTime(),
    ]);
    const stats = await getWorkspaceStats(sites, live, incidents);

    return (
        <>
            <CommandPageHeader eyebrow="Aerionic Command" title={`Welcome back, ${firstName(viewer.user.name)}`} />

            <StatGrid
                items={[
                    { value: String(stats.live), label: "Active incidents", tone: stats.live ? "destructive" : "default" },
                    { value: `${stats.monitoring} / ${stats.sites}`, label: "Sites monitoring" },
                    { value: String(stats.attention), label: "Need attention", tone: stats.attention ? "warning" : "default" },
                    { value: String(stats.lastMonth), label: "Incidents · last 30 days" },
                ]}
            />

            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
                <ActiveIncidentsCard
                    incidents={live}
                    now={now}
                    actions={(
                        <ReportIncidentDialog
                            sites={reportSites(sites)}
                            test
                            trigger={(
                                <Button variant="outline" size="sm">
                                    <PlusIcon data-icon="inline-start" />
                                    Create test incident
                                </Button>
                            )}
                        />
                    )}
                />
                <SiteStatusList sites={sites} liveSiteIds={new Set(live.map((i) => i.propertyId))} />
            </div>

            <RecentIncidents incidents={incidents.slice(0, 6)} showProperty />
        </>
    );
}

export default async function Page() {
    const viewer = await getViewer();
    return viewer.role === "owner"
        ? <OwnerOverview viewer={viewer} owner={viewer.user} />
        : <OperatorOverview viewer={viewer} />;
}
