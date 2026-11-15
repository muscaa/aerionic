import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlusIcon, SirenIcon } from "lucide-react";

import { getIncidents, getLiveIncidents, getServerTime, getSite, getViewer } from "@server/command";
import { pageMetadata } from "@shared/seo";
import { Button } from "@/components/ui/button";
import {
    CommandPageHeader,
    LiveIncidentList,
    ReportIncidentDialog,
    reportSites,
} from "@/components/sections/command/shared";
import { PropertyCameras, PropertyOverview, RecentIncidents } from "@/components/sections/command/overview";
import { SiteDetails } from "@/components/sections/command/sites";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Props = PageProps<"/command/sites/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { id } = await params;
    return pageMetadata({
        title: id,
        description: "A site's status, cameras, connections and incidents.",
        path: `/command/sites/${id}`,
    });
}

export default async function Page({ params }: Props) {
    const { id } = await params;
    const viewer = await getViewer();
    if (viewer.role !== "operator") notFound();

    const site = getSite(viewer, decodeURIComponent(id));
    if (!site) notFound();

    const [incidents, live, now] = await Promise.all([
        getIncidents(site),
        getLiveIncidents(viewer),
        getServerTime(),
    ]);
    const liveHere = live.filter((i) => i.propertyId === site.id);
    const sites = reportSites([site]);

    return (
        <>
            <CommandPageHeader
                eyebrow={site.id}
                title={site.name}
                description={`${site.kind} · ${site.address}`}
                actions={(
                    <>
                        <ReportIncidentDialog
                            sites={sites}
                            siteId={site.id}
                            test
                            trigger={(
                                <Button variant="outline" size="sm">
                                    <PlusIcon data-icon="inline-start" />
                                    Test incident
                                </Button>
                            )}
                        />
                        <ReportIncidentDialog
                            sites={sites}
                            siteId={site.id}
                            trigger={(
                                <Button variant="outline" size="sm" className="border-color4-line text-destructive hover:bg-color4-background">
                                    <SirenIcon data-icon="inline-start" />
                                    Report incident
                                </Button>
                            )}
                        />
                    </>
                )}
            />

            {!!liveHere.length && (
                <Card size="sm" className="ring-color4-line">
                    <CardHeader className="border-b border-border-soft">
                        <CardTitle className="text-destructive">Active at this site</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <LiveIncidentList incidents={liveHere} now={now} />
                    </CardContent>
                </Card>
            )}

            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
                <div className="grid min-w-0 gap-5">
                    <PropertyOverview property={site} />
                    <RecentIncidents incidents={incidents.slice(0, 6)} />
                </div>
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-1">
                    <SiteDetails site={site} live={!!liveHere.length} />
                    <PropertyCameras property={site} />
                </div>
            </div>
        </>
    );
}
