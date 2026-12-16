import type { Metadata } from "next";
import { PlusIcon } from "lucide-react";

import { getLiveIncidents, getViewerFor, propertiesFor } from "@server/command";
import { can } from "@shared/auth";
import { pageMetadata } from "@shared/seo";
import { NoSites } from "@/components/sections/command/shared";
import { SiteFormDialog, SiteGrid } from "@/components/sections/command/sites";

export const metadata: Metadata = pageMetadata({
    title: "Sites",
    description: "Every site in the workspace and how it's being watched.",
    path: "/command/sites",
});

export default async function Page() {
    const viewer = await getViewerFor({ property: ["update"] });
    const [sites, live] = await Promise.all([propertiesFor(viewer), getLiveIncidents(viewer)]);

    const addSite = can(viewer, { property: ["create"] }) && (
        <SiteFormDialog
            mode="create"
            trigger={{
                size: "sm",
                label: (
                    <>
                        <PlusIcon data-icon="inline-start" />
                        Add site
                    </>
                ),
            }}
        />
    );

    if (!sites.length) {
        return (
            <NoSites
                description={addSite
                    ? "Add the first site. Its owners get access to the owner portal."
                    : "Sites appear here once an admin adds them."}
                action={addSite}
            />
        );
    }

    return <SiteGrid sites={sites} liveSiteIds={live.map((i) => i.propertyId)} actions={addSite} />;
}
