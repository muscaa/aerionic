import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlusIcon, SirenIcon } from "lucide-react";

import { getLiveIncidents, getServerTime, getViewer, propertiesFor } from "@server/command";
import { pageMetadata } from "@shared/seo";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { LiveIncidentList, ReportIncidentDialog, reportSites } from "@/components/sections/command/shared";

export const metadata: Metadata = pageMetadata({
    title: "Active incidents",
    description: "Every incident being handled right now.",
    path: "/command/active",
});

export default async function Page() {
    const viewer = await getViewer();
    if (viewer.role !== "operator") notFound();

    const [live, now] = await Promise.all([getLiveIncidents(viewer), getServerTime()]);
    const sites = reportSites(propertiesFor(viewer));

    return (
        <Card size="sm">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>
                    {live.length} active {live.length === 1 ? "incident" : "incidents"}
                </CardTitle>
                <CardAction className="flex flex-wrap gap-2.5">
                    <ReportIncidentDialog
                        sites={sites}
                        test
                        trigger={(
                            <Button variant="outline" size="xs">
                                <PlusIcon data-icon="inline-start" />
                                Test incident
                            </Button>
                        )}
                    />
                    <ReportIncidentDialog
                        sites={sites}
                        trigger={(
                            <Button variant="outline" size="xs" className="border-color4-line text-destructive hover:bg-color4-background">
                                <SirenIcon data-icon="inline-start" />
                                Report incident
                            </Button>
                        )}
                    />
                </CardAction>
            </CardHeader>
            <CardContent>
                {live.length ? (
                    <LiveIncidentList incidents={live} now={now} />
                ) : (
                    <Empty>
                        <EmptyHeader>
                            <EmptyMedia variant="icon">
                                <SirenIcon />
                            </EmptyMedia>
                            <EmptyTitle>No active incidents</EmptyTitle>
                            <EmptyDescription>
                                When a camera raises an event it opens here, with review, request and resolve on one screen.
                            </EmptyDescription>
                        </EmptyHeader>
                    </Empty>
                )}
            </CardContent>
        </Card>
    );
}
