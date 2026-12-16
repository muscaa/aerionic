import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PencilIcon, PlusIcon, Settings2Icon, SirenIcon } from "lucide-react";

import { getIncidents, getLiveIncidents, getServerTime, getSiteByCode, getViewerFor } from "@server/command";
import { getSiteFormValues } from "@server/command/sites";
import { can } from "@shared/auth";
import { pageMetadata } from "@shared/seo";
import {
    CommandPageHeader,
    LiveIncidentList,
    ReportIncidentDialog,
    reportSites,
} from "@/components/sections/command/shared";
import { PropertyCameras, PropertyOverview, RecentIncidents } from "@/components/sections/command/overview";
import { DeleteSiteDialog, SiteDetails, SiteFormDialog, SiteOwners } from "@/components/sections/command/sites";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "@/components/link";

type Props = PageProps<"/command/sites/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { id } = await params;
    return pageMetadata({
        title: decodeURIComponent(id).toUpperCase(),
        description: "A site's status, cameras, connections and incidents.",
        path: `/command/sites/${id}`,
    });
}

export default async function Page({ params }: Props) {
    const { id } = await params;
    const viewer = await getViewerFor({ property: ["update"] });

    const site = await getSiteByCode(viewer, decodeURIComponent(id));
    if (!site) notFound();

    const admin = can(viewer, { property: ["update", "delete"], user: ["create"] });
    const [incidents, live, now, formValues] = await Promise.all([
        getIncidents(site),
        getLiveIncidents(viewer),
        getServerTime(),
        admin ? getSiteFormValues(site.id) : undefined,
    ]);
    const liveHere = live.filter((i) => i.propertyId === site.id);
    const sites = reportSites([site]);

    return (
        <>
            <CommandPageHeader
                eyebrow={site.code}
                title={site.name}
                description={`${site.kind} · ${site.address}`}
                actions={(
                    <>
                        <Button
                            variant="outline"
                            size="sm"
                            render={<Link to="/command/settings" searchParams={[["site", site.id]]} />}
                        >
                            <Settings2Icon data-icon="inline-start" />
                            Settings
                        </Button>
                        {formValues && (
                            <SiteFormDialog
                                mode="edit"
                                site={{ ...formValues, id: site.id }}
                                trigger={{
                                    variant: "outline",
                                    size: "sm",
                                    label: (
                                        <>
                                            <PencilIcon data-icon="inline-start" />
                                            Edit
                                        </>
                                    ),
                                }}
                            />
                        )}
                        <ReportIncidentDialog
                            sites={sites}
                            siteId={site.id}
                            test
                            trigger={{
                                variant: "outline",
                                size: "sm",
                                label: (
                                    <>
                                        <PlusIcon data-icon="inline-start" />
                                        Test incident
                                    </>
                                ),
                            }}
                        />
                        <ReportIncidentDialog
                            sites={sites}
                            siteId={site.id}
                            trigger={{
                                variant: "outline",
                                size: "sm",
                                className: "border-color4-line text-destructive hover:bg-color4-background",
                                label: (
                                    <>
                                        <SirenIcon data-icon="inline-start" />
                                        Report incident
                                    </>
                                ),
                            }}
                        />
                        {admin && <DeleteSiteDialog siteId={site.id} name={site.name} />}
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
                    <SiteOwners siteId={site.id} owners={site.owners} editable={admin} />
                    <PropertyCameras property={site} />
                </div>
            </div>
        </>
    );
}
