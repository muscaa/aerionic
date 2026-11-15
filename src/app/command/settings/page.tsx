import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getViewer, propertiesFor } from "@server/command";
import { pageMetadata } from "@shared/seo";
import { SitePicker, SiteSettingsForm } from "@/components/sections/command/settings";

export const metadata: Metadata = pageMetadata({
    title: "Settings",
    description: "Per-site configuration: CCTV evidence, response routing, cameras and access.",
    path: "/command/settings",
});

export default async function Page({ searchParams }: PageProps<"/command/settings">) {
    const viewer = await getViewer();
    if (viewer.role !== "operator") notFound();

    const sites = propertiesFor(viewer);
    const { site: siteParam } = await searchParams;
    const site = sites.find((s) => s.id === siteParam) ?? sites[0];

    return (
        <>
            <SitePicker sites={sites.map(({ id, name }) => ({ id, name }))} value={site.id} />
            {/* keyed so every field resets to the new site's values */}
            <SiteSettingsForm key={site.id} site={site} />
        </>
    );
}
