import type { Property } from "@type/command";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DescriptionList } from "@/components/sections/shared";
import { SiteStatusBadge } from "../shared";

/** How a site is watched and connected: who supervises, who flies, what records, where requests go. */
export function SiteDetails({ site, live }: { site: Property; live: boolean }) {
    return (
        <Card size="sm">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>Site connections</CardTitle>
            </CardHeader>
            <CardContent>
                <DescriptionList
                    items={[
                        { term: "Status", detail: <SiteStatusBadge status={site.status} live={live} className="ml-auto" /> },
                        { term: "Owner company", detail: site.company ?? "Not set" },
                        { term: "Supervision", detail: site.supervision ?? "Not set" },
                        { term: "Aerial response", detail: site.aerialPartner ?? "Not set" },
                        { term: "Recording", detail: site.recording },
                        { term: "Connection", detail: site.connection },
                        { term: "Footage kept", detail: site.retentionDays ? `${site.retentionDays} days` : "Not set" },
                        {
                            term: "Response requests",
                            detail: site.settings.responseMode === "test"
                                ? "Test mode"
                                : `Live · ${site.settings.flightOpsContact ?? "no contact set"}`,
                        },
                    ]}
                />
            </CardContent>
        </Card>
    );
}
