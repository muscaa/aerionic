import type { Metadata } from "next";

import { getLiveIncidents, getSelectedProperty, getSidebarOpen, getViewer } from "@server/command";
import { CommandSidebarLayout, type LayoutProps } from "@/components/layouts";
import { pageMetadata } from "@shared/seo";

export const metadata: Metadata = {
    ...pageMetadata({
        title: "Command",
        description: "Live incidents, sites and evidence for every property Aerionic protects.",
        path: "/command",
    }),
    // owner-only pages; nothing here belongs in a search index
    robots: { index: false, follow: false },
};

export default async function Layout({ children }: LayoutProps) {
    const viewer = await getViewer();
    const [property, live, sidebarOpen] = await Promise.all([
        viewer.role === "owner" ? getSelectedProperty(viewer.user) : undefined,
        getLiveIncidents(viewer),
        getSidebarOpen(),
    ]);

    return (
        <CommandSidebarLayout
            viewer={viewer}
            activePropertyId={property?.id}
            liveCount={live.length}
            sidebarOpen={sidebarOpen}
        >
            {children}
        </CommandSidebarLayout>
    );
}
