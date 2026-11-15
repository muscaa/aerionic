import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getLiveIncidents, getViewer, propertiesFor } from "@server/command";
import { pageMetadata } from "@shared/seo";
import { SiteGrid } from "@/components/sections/command/sites";

export const metadata: Metadata = pageMetadata({
    title: "Sites",
    description: "Every site in the workspace and how it's being watched.",
    path: "/command/sites",
});

export default async function Page() {
    const viewer = await getViewer();
    if (viewer.role !== "operator") notFound();

    const live = await getLiveIncidents(viewer);
    return <SiteGrid sites={propertiesFor(viewer)} liveSiteIds={live.map((i) => i.propertyId)} />;
}
