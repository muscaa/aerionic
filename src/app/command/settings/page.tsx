import type { Metadata } from "next";

import { getViewerFor, propertiesFor } from "@server/command";
import { getAgentStatus } from "@server/agents";
import { listCameraStreamUrls } from "@server/command/sites";
import { can } from "@shared/auth";
import { pageMetadata } from "@shared/seo";
import { NoSites } from "@/components/sections/command/shared";
import { SitePicker, SiteSettingsForm } from "@/components/sections/command/settings";

export const metadata: Metadata = pageMetadata({
    title: "Site settings",
    description: "Per-site configuration: CCTV evidence, response routing, cameras and access.",
    path: "/command/settings",
});

export default async function Page({ searchParams }: PageProps<"/command/settings">) {
    const viewer = await getViewerFor({ property: ["update"] });

    const sites = await propertiesFor(viewer);
    const { site: siteParam } = await searchParams;
    const site = sites.find((s) => s.id === siteParam) ?? sites[0];
    if (!site) {
        return <NoSites description="Add a site on the Sites page, then configure it here." />;
    }

    return (
        <>
            <SitePicker sites={sites.map(({ id, code, name }) => ({ id, code, name }))} value={site.id} />
            {/* keyed so every field starts over from the site's saved values: another site, or this one saved */}
            <SiteSettingsForm
                key={`${site.id}-${site.updatedAt}`}
                site={site}
                canCommission={can(viewer, { property: ["commission"] })}
                // the page is for operators and admins only (getViewerFor above), who edit the addresses
                streamUrls={await listCameraStreamUrls(site.id)}
                server={await getAgentStatus(site.id)}
            />
        </>
    );
}
